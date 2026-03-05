package handlers

import (
	"crypto/tls"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os/exec"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
	"github.com/likexian/whois"
	whoisparser "github.com/likexian/whois-parser"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

type WSMessage struct {
	Type     string      `json:"type"`
	Data     interface{} `json:"data,omitempty"`
	Message  string      `json:"message,omitempty"`
	Progress int         `json:"progress,omitempty"`
}

func sendWS(conn *websocket.Conn, mu *sync.Mutex, msg WSMessage) {
	mu.Lock()
	defer mu.Unlock()
	conn.WriteJSON(msg)
}

var commonServices = map[int]string{
	21: "FTP", 22: "SSH", 23: "Telnet", 25: "SMTP", 53: "DNS",
	80: "HTTP", 110: "POP3", 143: "IMAP", 443: "HTTPS", 445: "SMB",
	3306: "MySQL", 3389: "RDP", 5432: "PostgreSQL", 5900: "VNC",
	6379: "Redis", 8080: "HTTP-Alt", 8443: "HTTPS-Alt", 27017: "MongoDB",
	9200: "Elasticsearch", 5672: "AMQP", 1521: "Oracle", 1433: "MSSQL",
	6443: "Kubernetes", 2375: "Docker", 2376: "Docker-TLS", 9092: "Kafka",
}

// PortScanWS streams port scan results via WebSocket.
func PortScanWS(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	var req struct {
		Host    string `json:"host"`
		Ports   string `json:"ports"`
		Timeout int    `json:"timeout"`
	}
	if err := conn.ReadJSON(&req); err != nil {
		return
	}
	if req.Timeout == 0 {
		req.Timeout = 1000
	}

	ports := parsePorts(req.Ports)
	if len(ports) == 0 {
		ports = []int{21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 3306, 3389, 5432, 5900, 6379, 8080, 8443, 27017}
	}

	mu := &sync.Mutex{}
	sem := make(chan struct{}, 100)
	var wg sync.WaitGroup
	total := len(ports)
	done := 0

	for _, port := range ports {
		wg.Add(1)
		sem <- struct{}{}
		go func(p int) {
			defer wg.Done()
			defer func() { <-sem }()

			addr := fmt.Sprintf("%s:%d", req.Host, p)
			tc, err := net.DialTimeout("tcp", addr, time.Duration(req.Timeout)*time.Millisecond)
			svc, ok := commonServices[p]
			if !ok {
				svc = "unknown"
			}
			result := map[string]interface{}{
				"port":    p,
				"open":    err == nil,
				"service": svc,
			}
			if err == nil {
				tc.Close()
			}
			mu.Lock()
			done++
			progress := (done * 100) / total
			mu.Unlock()
			sendWS(conn, mu, WSMessage{Type: "result", Data: result, Progress: progress})
		}(port)
	}
	wg.Wait()
	sendWS(conn, mu, WSMessage{Type: "done", Message: fmt.Sprintf("Scanned %d ports", total)})
}

func parsePorts(s string) []int {
	var ports []int
	if s == "" {
		return ports
	}
	for _, part := range strings.Split(s, ",") {
		part = strings.TrimSpace(part)
		if strings.Contains(part, "-") {
			bounds := strings.SplitN(part, "-", 2)
			start, e1 := strconv.Atoi(strings.TrimSpace(bounds[0]))
			end, e2 := strconv.Atoi(strings.TrimSpace(bounds[1]))
			if e1 == nil && e2 == nil {
				for p := start; p <= end && p <= 65535; p++ {
					ports = append(ports, p)
				}
			}
		} else {
			if p, err := strconv.Atoi(part); err == nil {
				ports = append(ports, p)
			}
		}
	}
	return ports
}

// PingWS streams ping results via WebSocket.
func PingWS(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	var req struct {
		Host  string `json:"host"`
		Count int    `json:"count"`
	}
	if err := conn.ReadJSON(&req); err != nil {
		return
	}
	if req.Count <= 0 || req.Count > 20 {
		req.Count = 4
	}
	mu := &sync.Mutex{}
	for i := 0; i < req.Count; i++ {
		cmd := exec.Command("ping", "-c", "1", "-W", "2", req.Host)
		out, err := cmd.CombinedOutput()
		output := string(out)
		if err != nil {
			sendWS(conn, mu, WSMessage{Type: "result", Data: map[string]interface{}{
				"seq": i + 1, "ms": 0, "status": "timeout", "output": output,
			}})
		} else {
			ms := parseRTT(output)
			sendWS(conn, mu, WSMessage{Type: "result", Data: map[string]interface{}{
				"seq": i + 1, "ms": ms, "status": "ok", "output": output,
			}})
		}
		time.Sleep(500 * time.Millisecond)
	}
	sendWS(conn, mu, WSMessage{Type: "done", Message: "Ping complete"})
}

func parseRTT(output string) float64 {
	idx := strings.Index(output, "time=")
	if idx == -1 {
		return 0
	}
	rest := output[idx+5:]
	end := strings.Index(rest, " ms")
	if end == -1 {
		return 0
	}
	v, _ := strconv.ParseFloat(strings.TrimSpace(rest[:end]), 64)
	return v
}

// TracerouteWS streams traceroute hops via WebSocket.
func TracerouteWS(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	var req struct {
		Host string `json:"host"`
	}
	if err := conn.ReadJSON(&req); err != nil {
		return
	}
	mu := &sync.Mutex{}
	cmd := exec.Command("traceroute", "-n", "-w", "2", "-m", "30", req.Host)
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		sendWS(conn, mu, WSMessage{Type: "error", Message: err.Error()})
		return
	}
	if err := cmd.Start(); err != nil {
		sendWS(conn, mu, WSMessage{Type: "error", Message: err.Error()})
		return
	}
	buf := make([]byte, 4096)
	hopNum := 0
	for {
		n, err := stdout.Read(buf)
		if n > 0 {
			for _, line := range strings.Split(string(buf[:n]), "\n") {
				line = strings.TrimSpace(line)
				if line != "" {
					hopNum++
					sendWS(conn, mu, WSMessage{Type: "result", Data: map[string]interface{}{
						"hop": hopNum, "line": line,
					}})
				}
			}
		}
		if err != nil {
			break
		}
	}
	cmd.Wait()
	sendWS(conn, mu, WSMessage{Type: "done", Message: "Traceroute complete"})
}

// IPScanWS streams subnet scan results via WebSocket.
func IPScanWS(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	var req struct {
		CIDR string `json:"cidr"`
	}
	if err := conn.ReadJSON(&req); err != nil {
		return
	}
	mu := &sync.Mutex{}
	_, ipNet, err := net.ParseCIDR(req.CIDR)
	if err != nil {
		sendWS(conn, mu, WSMessage{Type: "error", Message: "Invalid CIDR: " + err.Error()})
		return
	}

	var ips []string
	for ip := cloneIP(ipNet.IP); ipNet.Contains(ip); incrementIP(ip) {
		ips = append(ips, ip.String())
	}
	if len(ips) > 256 {
		sendWS(conn, mu, WSMessage{Type: "error", Message: "CIDR range too large (max /24)"})
		return
	}

	sem := make(chan struct{}, 50)
	var wg sync.WaitGroup
	total := len(ips)
	done := 0

	for _, ip := range ips {
		wg.Add(1)
		sem <- struct{}{}
		go func(ipAddr string) {
			defer wg.Done()
			defer func() { <-sem }()
			alive := isHostAlive(ipAddr)
			mu.Lock()
			done++
			progress := (done * 100) / total
			mu.Unlock()
			if alive {
				hostname := ""
				if names, err := net.LookupAddr(ipAddr); err == nil && len(names) > 0 {
					hostname = strings.TrimSuffix(names[0], ".")
				}
				sendWS(conn, mu, WSMessage{Type: "result", Data: map[string]interface{}{
					"ip": ipAddr, "alive": true, "hostname": hostname,
				}, Progress: progress})
			}
		}(ip)
	}
	wg.Wait()
	sendWS(conn, mu, WSMessage{Type: "done", Message: fmt.Sprintf("Scanned %d hosts", total)})
}

func isHostAlive(ip string) bool {
	for _, port := range []string{"80", "443", "22", "3389", "8080"} {
		if conn, err := net.DialTimeout("tcp", net.JoinHostPort(ip, port), 500*time.Millisecond); err == nil {
			conn.Close()
			return true
		}
	}
	return exec.Command("ping", "-c", "1", "-W", "1", ip).Run() == nil
}

func cloneIP(ip net.IP) net.IP {
	clone := make(net.IP, len(ip))
	copy(clone, ip)
	return clone
}

func incrementIP(ip net.IP) {
	for j := len(ip) - 1; j >= 0; j-- {
		ip[j]++
		if ip[j] > 0 {
			break
		}
	}
}

// DNSLookup handles DNS record lookups.
func DNSLookup(c *gin.Context) {
	var req struct {
		Domain string `json:"domain"`
		Type   string `json:"type"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}

	result := map[string]interface{}{"domain": req.Domain, "type": req.Type}
	var lookupErr error

	switch strings.ToUpper(req.Type) {
	case "A":
		ips, err := net.LookupHost(req.Domain)
		lookupErr = err
		result["records"] = ips
	case "AAAA":
		ips, err := net.LookupIP(req.Domain)
		lookupErr = err
		var v6 []string
		for _, ip := range ips {
			if ip.To4() == nil {
				v6 = append(v6, ip.String())
			}
		}
		result["records"] = v6
	case "MX":
		mxs, err := net.LookupMX(req.Domain)
		lookupErr = err
		var recs []map[string]interface{}
		for _, mx := range mxs {
			recs = append(recs, map[string]interface{}{"host": mx.Host, "pref": mx.Pref})
		}
		result["records"] = recs
	case "TXT":
		txts, err := net.LookupTXT(req.Domain)
		lookupErr = err
		result["records"] = txts
	case "NS":
		nss, err := net.LookupNS(req.Domain)
		lookupErr = err
		var recs []string
		for _, ns := range nss {
			recs = append(recs, ns.Host)
		}
		result["records"] = recs
	case "CNAME":
		cname, err := net.LookupCNAME(req.Domain)
		lookupErr = err
		result["records"] = []string{cname}
	case "PTR":
		names, err := net.LookupAddr(req.Domain)
		lookupErr = err
		result["records"] = names
	default:
		ips, err := net.LookupHost(req.Domain)
		lookupErr = err
		result["records"] = ips
		result["type"] = "A"
	}

	if lookupErr != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": lookupErr.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": result})
}

// WHOISLookup handles WHOIS queries.
func WHOISLookup(c *gin.Context) {
	var req struct {
		Domain string `json:"domain"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	raw, err := whois.Whois(req.Domain)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	parsed, err := whoisparser.Parse(raw)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{"raw": raw}})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"raw": raw, "parsed": parsed,
	}})
}

// HTTPHeaders inspects response headers and grades security.
func HTTPHeaders(c *gin.Context) {
	var req struct {
		URL string `json:"url"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	client := &http.Client{
		Timeout: 10 * time.Second,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			return http.ErrUseLastResponse
		},
	}
	resp, err := client.Get(req.URL)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	defer resp.Body.Close()

	headers := map[string][]string{}
	for k, v := range resp.Header {
		headers[k] = v
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"status":  resp.Status,
		"code":    resp.StatusCode,
		"headers": headers,
		"score":   scoreSecurityHeaders(resp.Header),
	}})
}

func scoreSecurityHeaders(h http.Header) map[string]interface{} {
	checks := []struct{ name, header string }{
		{"Strict-Transport-Security", "Strict-Transport-Security"},
		{"Content-Security-Policy", "Content-Security-Policy"},
		{"X-Frame-Options", "X-Frame-Options"},
		{"X-Content-Type-Options", "X-Content-Type-Options"},
		{"Referrer-Policy", "Referrer-Policy"},
		{"Permissions-Policy", "Permissions-Policy"},
	}
	present := 0
	details := []map[string]interface{}{}
	for _, ch := range checks {
		val := h.Get(ch.header)
		found := val != ""
		if found {
			present++
		}
		details = append(details, map[string]interface{}{"name": ch.name, "present": found, "value": val})
	}
	grades := []string{"F", "F", "D", "C", "B", "A", "A+"}
	return map[string]interface{}{"grade": grades[present], "score": present, "max": 6, "details": details}
}

// GeoIP returns geolocation info for an IP.
func GeoIP(c *gin.Context) {
	var req struct {
		IP string `json:"ip"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	apiURL := fmt.Sprintf("http://ip-api.com/json/%s?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query", req.IP)
	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Get(apiURL)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	defer resp.Body.Close()
	var result map[string]interface{}
	body, _ := io.ReadAll(resp.Body)
	json.Unmarshal(body, &result)
	c.JSON(http.StatusOK, gin.H{"success": true, "data": result})
}

// SSLCheck inspects TLS certificate details.
func SSLCheck(c *gin.Context) {
	var req struct {
		Host string `json:"host"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	host := req.Host
	if !strings.Contains(host, ":") {
		host += ":443"
	}
	dialer := &net.Dialer{Timeout: 10 * time.Second}
	conn, err := tls.DialWithDialer(dialer, "tcp", host, &tls.Config{InsecureSkipVerify: false})
	if err != nil {
		conn, err = tls.DialWithDialer(dialer, "tcp", host, &tls.Config{InsecureSkipVerify: true})
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
	}
	defer conn.Close()
	certs := conn.ConnectionState().PeerCertificates
	if len(certs) == 0 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "No certificates found"})
		return
	}
	cert := certs[0]
	var sans []string
	sans = append(sans, cert.DNSNames...)
	for _, ip := range cert.IPAddresses {
		sans = append(sans, ip.String())
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"subject":          cert.Subject.CommonName,
		"issuer":           cert.Issuer.CommonName,
		"validFrom":        cert.NotBefore.Format(time.RFC3339),
		"validTo":          cert.NotAfter.Format(time.RFC3339),
		"daysUntilExpiry":  int(time.Until(cert.NotAfter).Hours() / 24),
		"expired":          time.Now().After(cert.NotAfter),
		"sans":             sans,
		"serialNumber":     cert.SerialNumber.String(),
		"version":          cert.Version,
		"tlsVersion":       tlsVersionName(conn.ConnectionState().Version),
		"cipherSuite":      tls.CipherSuiteName(conn.ConnectionState().CipherSuite),
		"signatureAlgorithm": cert.SignatureAlgorithm.String(),
	}})
}

func tlsVersionName(v uint16) string {
	switch v {
	case tls.VersionTLS10:
		return "TLS 1.0"
	case tls.VersionTLS11:
		return "TLS 1.1"
	case tls.VersionTLS12:
		return "TLS 1.2"
	case tls.VersionTLS13:
		return "TLS 1.3"
	}
	return fmt.Sprintf("0x%04X", v)
}

// SubnetCalculator computes subnet details from a CIDR.
func SubnetCalculator(c *gin.Context) {
	var req struct {
		CIDR string `json:"cidr"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	ip, ipNet, err := net.ParseCIDR(req.CIDR)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	mask := ipNet.Mask
	ones, bits := mask.Size()
	broadcast := make(net.IP, len(ipNet.IP))
	for i := range ipNet.IP {
		broadcast[i] = ipNet.IP[i] | ^mask[i]
	}
	totalHosts := 1 << uint(bits-ones)
	usableHosts := totalHosts - 2
	if ones >= 31 {
		usableHosts = totalHosts
	}
	firstUsable := cloneIP(ipNet.IP)
	lastUsable := cloneIP(broadcast)
	if ones < 31 {
		firstUsable[len(firstUsable)-1]++
		lastUsable[len(lastUsable)-1]--
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"ip":           ip.String(),
		"network":      ipNet.IP.String(),
		"broadcast":    broadcast.String(),
		"mask":         net.IP(mask).String(),
		"cidrNotation": fmt.Sprintf("/%d", ones),
		"firstUsable":  firstUsable.String(),
		"lastUsable":   lastUsable.String(),
		"totalHosts":   totalHosts,
		"usableHosts":  usableHosts,
		"ipClass":      getIPClass(ipNet.IP),
		"isPrivate":    isPrivateIP(ipNet.IP),
	}})
}

func getIPClass(ip net.IP) string {
	ip4 := ip.To4()
	if ip4 == nil {
		return "IPv6"
	}
	switch {
	case ip4[0] < 128:
		return "A"
	case ip4[0] < 192:
		return "B"
	case ip4[0] < 224:
		return "C"
	case ip4[0] < 240:
		return "D"
	default:
		return "E"
	}
}

func isPrivateIP(ip net.IP) bool {
	for _, cidr := range []string{"10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8", "::1/128", "fc00::/7"} {
		_, network, _ := net.ParseCIDR(cidr)
		if network != nil && network.Contains(ip) {
			return true
		}
	}
	return false
}

// ReverseDNS resolves IP to hostname.
func ReverseDNS(c *gin.Context) {
	var req struct {
		IP string `json:"ip"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	names, err := net.LookupAddr(req.IP)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"ip": req.IP, "hostnames": names,
	}})
}

// URLAnalyzer breaks down a URL into its components.
func URLAnalyzer(c *gin.Context) {
	var req struct {
		URL string `json:"url"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	parsed, err := url.Parse(req.URL)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	params := map[string][]string{}
	for k, v := range parsed.Query() {
		params[k] = v
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"scheme":   parsed.Scheme,
		"host":     parsed.Host,
		"hostname": parsed.Hostname(),
		"port":     parsed.Port(),
		"path":     parsed.Path,
		"query":    parsed.RawQuery,
		"fragment": parsed.Fragment,
		"params":   params,
		"user":     parsed.User.String(),
		"full":     parsed.String(),
	}})
}
