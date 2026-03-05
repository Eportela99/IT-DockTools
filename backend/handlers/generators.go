package handlers

import (
	"bytes"
	"encoding/base64"
	"fmt"
	"image/png"
	"math/rand"
	"net/http"
	"strings"
	"time"

	"github.com/boombuler/barcode"
	"github.com/boombuler/barcode/code128"
	"github.com/boombuler/barcode/ean"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/robfig/cron/v3"
	qrcode "github.com/skip2/go-qrcode"
)

// QRCode generates a QR code image as base64 PNG.
func QRCode(c *gin.Context) {
	var req struct {
		Content string `json:"content"`
		Size    int    `json:"size"`
		Level   string `json:"level"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Size <= 0 || req.Size > 1024 {
		req.Size = 256
	}
	level := qrcode.Medium
	switch strings.ToLower(req.Level) {
	case "low", "l":
		level = qrcode.Low
	case "high", "h":
		level = qrcode.High
	case "highest", "q":
		level = qrcode.Highest
	}
	png, err := qrcode.Encode(req.Content, level, req.Size)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
		"image":   "data:image/png;base64," + base64.StdEncoding.EncodeToString(png),
		"content": req.Content,
	}})
}

// Barcode generates a barcode image as base64 PNG.
func Barcode(c *gin.Context) {
	var req struct {
		Content string `json:"content"`
		Type    string `json:"type"`
		Width   int    `json:"width"`
		Height  int    `json:"height"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Width <= 0 {
		req.Width = 300
	}
	if req.Height <= 0 {
		req.Height = 100
	}

	var bc barcode.Barcode
	var err error
	switch strings.ToUpper(req.Type) {
	case "EAN13":
		bc, err = ean.Encode(req.Content)
	default:
		bc, err = code128.Encode(req.Content)
	}
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	scaled, err := barcode.Scale(bc, req.Width, req.Height)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	var buf bytes.Buffer
	if err := png.Encode(&buf, scaled); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
		"image":   "data:image/png;base64," + base64.StdEncoding.EncodeToString(buf.Bytes()),
		"content": req.Content,
		"type":    req.Type,
	}})
}

// UUIDGenerator generates UUIDs.
func UUIDGenerator(c *gin.Context) {
	var req struct {
		Version int `json:"version"`
		Count   int `json:"count"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Count <= 0 || req.Count > 100 {
		req.Count = 1
	}
	if req.Version == 0 {
		req.Version = 4
	}
	uuids := make([]string, req.Count)
	for i := range uuids {
		var u uuid.UUID
		var err error
		switch req.Version {
		case 1:
			u, err = uuid.NewUUID()
		case 7:
			u, err = uuid.NewV7()
		default:
			u, err = uuid.NewRandom()
		}
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		uuids[i] = u.String()
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"uuids":   uuids,
		"version": req.Version,
		"count":   req.Count,
	}})
}

// CronParser parses a cron expression and returns next run times.
func CronParser(c *gin.Context) {
	var req struct {
		Expression string `json:"expression"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	parser := cron.NewParser(cron.Minute | cron.Hour | cron.Dom | cron.Month | cron.Dow)
	schedule, err := parser.Parse(req.Expression)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid cron expression: " + err.Error()})
		return
	}
	next := time.Now()
	nextRuns := make([]string, 5)
	for i := range nextRuns {
		next = schedule.Next(next)
		nextRuns[i] = next.Format("2006-01-02 15:04:05 MST")
	}
	human := cronToHuman(req.Expression)
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"expression": req.Expression,
		"human":      human,
		"nextRuns":   nextRuns,
	}})
}

func cronToHuman(expr string) string {
	parts := strings.Fields(expr)
	if len(parts) != 5 {
		return "Custom schedule"
	}
	min, hour, dom, month, dow := parts[0], parts[1], parts[2], parts[3], parts[4]
	if min == "0" && hour == "*" && dom == "*" && month == "*" && dow == "*" {
		return "Every hour at minute 0"
	}
	if min == "*" && hour == "*" && dom == "*" && month == "*" && dow == "*" {
		return "Every minute"
	}
	if min == "0" && hour == "0" && dom == "*" && month == "*" && dow == "*" {
		return "Every day at midnight"
	}
	if min == "0" && hour == "0" && dom == "*" && month == "*" && dow == "0" {
		return "Every Sunday at midnight"
	}
	return fmt.Sprintf("At %s:%s on dom=%s month=%s dow=%s", hour, min, dom, month, dow)
}

var loremWords = []string{
	"lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
	"sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
	"magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation",
	"ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat",
	"duis", "aute", "irure", "reprehenderit", "in", "voluptate", "velit", "esse",
	"cillum", "eu", "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat",
	"cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia", "deserunt",
	"mollit", "anim", "id", "est", "laborum", "perspiciatis", "unde", "omnis", "iste",
}

// LoremIpsum generates lorem ipsum text.
func LoremIpsum(c *gin.Context) {
	var req struct {
		Type  string `json:"type"` // "words", "sentences", "paragraphs"
		Count int    `json:"count"`
		HTML  bool   `json:"html"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Count <= 0 {
		req.Count = 5
	}
	rng := rand.New(rand.NewSource(time.Now().UnixNano()))
	var result string

	switch req.Type {
	case "words":
		words := make([]string, req.Count)
		for i := range words {
			words[i] = loremWords[rng.Intn(len(loremWords))]
		}
		result = strings.Join(words, " ")
	case "paragraphs":
		paras := make([]string, req.Count)
		for i := range paras {
			numSentences := 3 + rng.Intn(5)
			sentences := make([]string, numSentences)
			for j := range sentences {
				sentences[j] = generateSentence(rng)
			}
			paras[i] = strings.Join(sentences, " ")
		}
		if req.HTML {
			htmlParas := make([]string, len(paras))
			for i, p := range paras {
				htmlParas[i] = "<p>" + p + "</p>"
			}
			result = strings.Join(htmlParas, "\n")
		} else {
			result = strings.Join(paras, "\n\n")
		}
	default: // sentences
		sentences := make([]string, req.Count)
		for i := range sentences {
			sentences[i] = generateSentence(rng)
		}
		result = strings.Join(sentences, " ")
	}

	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"text": result}})
}

func generateSentence(rng *rand.Rand) string {
	length := 6 + rng.Intn(10)
	words := make([]string, length)
	for i := range words {
		words[i] = loremWords[rng.Intn(len(loremWords))]
	}
	s := strings.Join(words, " ")
	return strings.ToUpper(s[:1]) + s[1:] + "."
}

var (
	firstNames = []string{"James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Barbara", "David", "Elizabeth", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen"}
	lastNames  = []string{"Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"}
	domains    = []string{"gmail.com", "yahoo.com", "outlook.com", "protonmail.com", "icloud.com", "hotmail.com"}
	streets    = []string{"Main St", "Oak Ave", "Maple Dr", "Cedar Ln", "Pine Rd", "Elm St", "Park Ave", "Lake Dr"}
	cities     = []string{"New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego"}
	states     = []string{"CA", "TX", "FL", "NY", "PA", "IL", "OH", "GA", "NC", "MI"}
)

// RandomData generates fake random data.
func RandomData(c *gin.Context) {
	var req struct {
		Type  string `json:"type"` // "person", "email", "phone", "address", "mixed"
		Count int    `json:"count"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Count <= 0 || req.Count > 1000 {
		req.Count = 10
	}
	rng := rand.New(rand.NewSource(time.Now().UnixNano()))
	records := make([]map[string]interface{}, req.Count)
	for i := range records {
		fn := firstNames[rng.Intn(len(firstNames))]
		ln := lastNames[rng.Intn(len(lastNames))]
		records[i] = map[string]interface{}{
			"firstName": fn,
			"lastName":  ln,
			"email":     strings.ToLower(fn+"."+ln) + fmt.Sprintf("%d", rng.Intn(999)) + "@" + domains[rng.Intn(len(domains))],
			"phone":     fmt.Sprintf("+1-%03d-%03d-%04d", 200+rng.Intn(800), 100+rng.Intn(900), rng.Intn(10000)),
			"address":   fmt.Sprintf("%d %s, %s, %s %05d", 100+rng.Intn(9900), streets[rng.Intn(len(streets))], cities[rng.Intn(len(cities))], states[rng.Intn(len(states))], rng.Intn(99999)),
			"age":       18 + rng.Intn(62),
		}
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"records": records,
		"count":   req.Count,
	}})
}
