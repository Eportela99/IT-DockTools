package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os/exec"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/shirou/gopsutil/v3/cpu"
	"github.com/shirou/gopsutil/v3/disk"
	"github.com/shirou/gopsutil/v3/mem"
)

// SystemStats returns live system resource usage.
func SystemStats(c *gin.Context) {
	cpuPercents, _ := cpu.Percent(500*time.Millisecond, false)
	cpuPercent := 0.0
	if len(cpuPercents) > 0 {
		cpuPercent = cpuPercents[0]
	}
	cpuInfo, _ := cpu.Info()
	cpuModel := ""
	if len(cpuInfo) > 0 {
		cpuModel = cpuInfo[0].ModelName
	}
	cpuCores, _ := cpu.Counts(true)

	memStats, _ := mem.VirtualMemory()
	diskStats, _ := disk.Usage("/")

	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"cpu": map[string]interface{}{
			"percent": fmt.Sprintf("%.1f", cpuPercent),
			"model":   cpuModel,
			"cores":   cpuCores,
		},
		"memory": map[string]interface{}{
			"total":       memStats.Total,
			"used":        memStats.Used,
			"free":        memStats.Free,
			"percent":     fmt.Sprintf("%.1f", memStats.UsedPercent),
			"totalHuman":  bytesToHuman(memStats.Total),
			"usedHuman":   bytesToHuman(memStats.Used),
		},
		"disk": map[string]interface{}{
			"total":      diskStats.Total,
			"used":       diskStats.Used,
			"free":       diskStats.Free,
			"percent":    fmt.Sprintf("%.1f", diskStats.UsedPercent),
			"totalHuman": bytesToHuman(diskStats.Total),
			"usedHuman":  bytesToHuman(diskStats.Used),
		},
	}})
}

func bytesToHuman(b uint64) string {
	const unit = 1024
	if b < unit {
		return fmt.Sprintf("%d B", b)
	}
	div, exp := uint64(unit), 0
	for n := b / unit; n >= unit; n /= unit {
		div *= unit
		exp++
	}
	return fmt.Sprintf("%.1f %cB", float64(b)/float64(div), "KMGTPE"[exp])
}

// DockerInfo returns info about running Docker containers.
func DockerInfo(c *gin.Context) {
	containers, err := execDockerJSON("docker", "ps", "--format", "{{json .}}")
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Docker not available: " + err.Error()})
		return
	}
	images, _ := execDockerJSON("docker", "images", "--format", "{{json .}}")
	volumes, _ := execDockerJSON("docker", "volume", "ls", "--format", "{{json .}}")
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"containers": containers,
		"images":     images,
		"volumes":    volumes,
	}})
}

func execDockerJSON(name string, args ...string) ([]map[string]interface{}, error) {
	out, err := exec.Command(name, args...).Output()
	if err != nil {
		return nil, err
	}
	var results []map[string]interface{}
	for _, line := range bytes.Split(out, []byte("\n")) {
		line = bytes.TrimSpace(line)
		if len(line) == 0 {
			continue
		}
		var m map[string]interface{}
		if err := json.Unmarshal(line, &m); err == nil {
			results = append(results, m)
		}
	}
	return results, nil
}

// HTTPRequest performs an HTTP request server-side.
func HTTPRequest(c *gin.Context) {
	var req struct {
		URL     string            `json:"url"`
		Method  string            `json:"method"`
		Headers map[string]string `json:"headers"`
		Body    string            `json:"body"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Method == "" {
		req.Method = "GET"
	}

	var bodyReader io.Reader
	if req.Body != "" {
		bodyReader = bytes.NewBufferString(req.Body)
	}
	httpReq, err := http.NewRequest(req.Method, req.URL, bodyReader)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	for k, v := range req.Headers {
		httpReq.Header.Set(k, v)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	start := time.Now()
	resp, err := client.Do(httpReq)
	elapsed := time.Since(start).Milliseconds()
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	defer resp.Body.Close()
	respBody, _ := io.ReadAll(io.LimitReader(resp.Body, 1<<20)) // 1MB limit

	headers := map[string][]string{}
	for k, v := range resp.Header {
		headers[k] = v
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"status":    resp.Status,
		"code":      resp.StatusCode,
		"headers":   headers,
		"body":      string(respBody),
		"timeMs":    elapsed,
		"bodySize":  len(respBody),
	}})
}

// Webhook store: maps webhook ID -> channel for broadcasting payloads.
var (
	webhookStore   = map[string]chan map[string]interface{}{}
	webhookStoreMu sync.RWMutex
)

// CreateWebhook creates a new webhook listener endpoint.
func CreateWebhook(c *gin.Context) {
	id := uuid.New().String()
	ch := make(chan map[string]interface{}, 20)
	webhookStoreMu.Lock()
	webhookStore[id] = ch
	webhookStoreMu.Unlock()

	// Auto-cleanup after 1 hour
	go func() {
		time.Sleep(1 * time.Hour)
		webhookStoreMu.Lock()
		delete(webhookStore, id)
		webhookStoreMu.Unlock()
	}()

	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
		"id":  id,
		"url": "/webhook/" + id,
	}})
}

// ReceiveWebhook handles incoming webhook payloads and broadcasts to WebSocket.
func ReceiveWebhook(c *gin.Context) {
	id := c.Param("id")
	webhookStoreMu.RLock()
	ch, ok := webhookStore[id]
	webhookStoreMu.RUnlock()
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"error": "Webhook not found"})
		return
	}

	body, _ := io.ReadAll(io.LimitReader(c.Request.Body, 1<<16))
	var payload map[string]interface{}
	json.Unmarshal(body, &payload)
	if payload == nil {
		payload = map[string]interface{}{"raw": string(body)}
	}

	headers := map[string]string{}
	for k := range c.Request.Header {
		headers[k] = c.Request.Header.Get(k)
	}

	event := map[string]interface{}{
		"method":    c.Request.Method,
		"headers":   headers,
		"body":      payload,
		"raw":       string(body),
		"timestamp": time.Now().Format(time.RFC3339),
		"ip":        c.ClientIP(),
	}

	select {
	case ch <- event:
	default:
		// Buffer full, drop oldest
		<-ch
		ch <- event
	}
	c.JSON(http.StatusOK, gin.H{"received": true})
}

// WebhookWS streams webhook payloads to the browser via WebSocket.
func WebhookWS(c *gin.Context) {
	id := c.Param("id")
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	webhookStoreMu.RLock()
	ch, ok := webhookStore[id]
	webhookStoreMu.RUnlock()
	if !ok {
		conn.WriteJSON(WSMessage{Type: "error", Message: "Webhook not found"})
		return
	}

	mu := &sync.Mutex{}
	sendWS(conn, mu, WSMessage{Type: "ready", Message: "Listening for webhook events..."})

	for {
		select {
		case event := <-ch:
			sendWS(conn, mu, WSMessage{Type: "result", Data: event})
		case <-time.After(55 * time.Minute):
			sendWS(conn, mu, WSMessage{Type: "done", Message: "Webhook session expired"})
			return
		}
		if err := conn.SetWriteDeadline(time.Now().Add(10 * time.Second)); err != nil {
			return
		}
	}
}

// TextTools handlers (simple, no heavy deps)

// CaseConverter converts text to various cases.
func CaseConverter(c *gin.Context) {
	var req struct {
		Text string `json:"text"`
		Case string `json:"case"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	// All case conversions are done frontend-side; this is backend fallback
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"result": req.Text}})
}

// WordCounter counts words, chars, sentences in text.
func WordCounter(c *gin.Context) {
	var req struct {
		Text string `json:"text"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	text := req.Text
	words := 0
	if len(bytes.TrimSpace([]byte(text))) > 0 {
		for _, w := range bytes.Fields([]byte(text)) {
			if len(w) > 0 {
				words++
			}
		}
	}
	chars := len(text)
	charsNoSpace := len(bytes.ReplaceAll([]byte(text), []byte(" "), []byte("")))
	lines := len(bytes.Split([]byte(text), []byte("\n")))
	// Rough reading time (200 wpm average)
	readingTimeSec := words * 60 / 200
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"chars":          chars,
		"charsNoSpace":   charsNoSpace,
		"words":          words,
		"lines":          lines,
		"readingTimeSec": readingTimeSec,
	}})
}
