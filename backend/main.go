package main

import (
	"log"
	"net/http"
	"sync"
	"time"

	"it-toolbox/handlers"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	r := gin.New()
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept"},
		ExposeHeaders:    []string{"Content-Disposition"},
		MaxAge:           12 * time.Hour,
	}))

	r.Use(rateLimiter())

	api := r.Group("/api")

	// Network tools
	net := api.Group("/network")
	net.POST("/dns", handlers.DNSLookup)
	net.POST("/whois", handlers.WHOISLookup)
	net.POST("/http-headers", handlers.HTTPHeaders)
	net.POST("/ssl", handlers.SSLCheck)
	net.POST("/subnet", handlers.SubnetCalculator)
	net.POST("/geoip", handlers.GeoIP)
	net.POST("/reverse-dns", handlers.ReverseDNS)
	net.POST("/url-analyzer", handlers.URLAnalyzer)

	// Crypto tools
	crypto := api.Group("/crypto")
	crypto.POST("/hash", handlers.HashGenerator)
	crypto.POST("/encrypt", handlers.Encrypt)
	crypto.POST("/decrypt", handlers.Decrypt)
	crypto.POST("/base64", handlers.Base64Tool)
	crypto.POST("/password", handlers.PasswordGenerator)
	crypto.POST("/jwt", handlers.JWTDecoder)
	crypto.POST("/bcrypt", handlers.BcryptTool)

	// Generator tools
	gen := api.Group("/generators")
	gen.POST("/qrcode", handlers.QRCode)
	gen.POST("/barcode", handlers.Barcode)
	gen.POST("/uuid", handlers.UUIDGenerator)
	gen.POST("/ssh-keys", handlers.SSHKeyGenerator)
	gen.POST("/cron", handlers.CronParser)
	gen.POST("/lorem", handlers.LoremIpsum)
	gen.POST("/random-data", handlers.RandomData)

	// Dev tools
	dev := api.Group("/devtools")
	dev.POST("/json-format", handlers.JSONFormatter)
	dev.POST("/xml-format", handlers.XMLFormatter)
	dev.POST("/yaml-json", handlers.YAMLJSONConverter)
	dev.POST("/regex", handlers.RegexTester)
	dev.POST("/diff", handlers.DiffTool)

	// File tools
	files := api.Group("/files")
	files.POST("/hash", handlers.FileHash)
	files.POST("/image-convert", handlers.ImageConvert)
	files.POST("/image-resize", handlers.ImageResize)
	files.POST("/csv-to-json", handlers.CSVToJSON)
	files.POST("/json-to-csv", handlers.JSONToCSV)
	files.POST("/pdf-merge", handlers.PDFMerge)
	files.POST("/exif", handlers.EXIFViewer)
	files.POST("/archive-create", handlers.ArchiveCreate)
	files.POST("/archive-extract", handlers.ArchiveExtract)

	// System tools
	sys := api.Group("/system")
	sys.GET("/stats", handlers.SystemStats)
	sys.GET("/docker", handlers.DockerInfo)
	sys.POST("/http-request", handlers.HTTPRequest)
	sys.POST("/webhook", handlers.CreateWebhook)
	r.POST("/webhook/:id", handlers.ReceiveWebhook)

	// WebSocket endpoints
	r.GET("/ws/portscan", handlers.PortScanWS)
	r.GET("/ws/ipscan", handlers.IPScanWS)
	r.GET("/ws/ping", handlers.PingWS)
	r.GET("/ws/traceroute", handlers.TracerouteWS)
	r.GET("/ws/webhook/:id", handlers.WebhookWS)

	log.Println("IT Toolbox backend listening on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}

type rateLimitEntry struct {
	count   int
	resetAt time.Time
}

var (
	rateLimitMap = make(map[string]*rateLimitEntry)
	rateLimitMu  sync.Mutex
)

func rateLimiter() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		rateLimitMu.Lock()
		entry, exists := rateLimitMap[ip]
		now := time.Now()
		if !exists || now.After(entry.resetAt) {
			rateLimitMap[ip] = &rateLimitEntry{count: 1, resetAt: now.Add(time.Minute)}
			rateLimitMu.Unlock()
			c.Next()
			return
		}
		entry.count++
		if entry.count > 100 {
			rateLimitMu.Unlock()
			c.JSON(http.StatusTooManyRequests, gin.H{"success": false, "error": "Rate limit exceeded (100 req/min)"})
			c.Abort()
			return
		}
		rateLimitMu.Unlock()
		c.Next()
	}
}
