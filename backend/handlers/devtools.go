package handlers

import (
	"encoding/json"
	"encoding/xml"
	"fmt"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/sergi/go-diff/diffmatchpatch"
	"gopkg.in/yaml.v3"
)

// JSONFormatter pretty-prints or minifies JSON.
func JSONFormatter(c *gin.Context) {
	var req struct {
		JSON   string `json:"json"`
		Action string `json:"action"` // "format", "minify", "validate"
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	var parsed interface{}
	if err := json.Unmarshal([]byte(req.JSON), &parsed); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid JSON: " + err.Error(), "valid": false})
		return
	}
	if req.Action == "minify" {
		minified, _ := json.Marshal(parsed)
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
			"result": string(minified), "valid": true,
		}})
		return
	}
	formatted, _ := json.MarshalIndent(parsed, "", "  ")
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"result": string(formatted), "valid": true,
	}})
}

// XMLFormatter pretty-prints XML.
func XMLFormatter(c *gin.Context) {
	var req struct {
		XML string `json:"xml"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	formatted, err := prettyPrintXML(req.XML)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid XML: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"result": formatted}})
}

func prettyPrintXML(input string) (string, error) {
	var buf strings.Builder
	d := xml.NewDecoder(strings.NewReader(input))
	depth := 0
	for {
		tok, err := d.Token()
		if err != nil {
			if err.Error() == "EOF" {
				break
			}
			return "", err
		}
		switch t := tok.(type) {
		case xml.StartElement:
			buf.WriteString(strings.Repeat("  ", depth))
			buf.WriteString("<" + t.Name.Local)
			for _, attr := range t.Attr {
				buf.WriteString(fmt.Sprintf(` %s="%s"`, attr.Name.Local, attr.Value))
			}
			buf.WriteString(">\n")
			depth++
		case xml.EndElement:
			depth--
			buf.WriteString(strings.Repeat("  ", depth))
			buf.WriteString("</" + t.Name.Local + ">\n")
		case xml.CharData:
			text := strings.TrimSpace(string(t))
			if text != "" {
				buf.WriteString(strings.Repeat("  ", depth))
				buf.WriteString(text + "\n")
			}
		}
	}
	return buf.String(), nil
}

// YAMLJSONConverter converts between YAML and JSON.
func YAMLJSONConverter(c *gin.Context) {
	var req struct {
		Input     string `json:"input"`
		Direction string `json:"direction"` // "yaml-to-json" or "json-to-yaml"
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	var result string
	var convErr error

	if req.Direction == "json-to-yaml" {
		var data interface{}
		if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid JSON: " + err.Error()})
			return
		}
		out, err := yaml.Marshal(data)
		result = string(out)
		convErr = err
	} else {
		var data interface{}
		if err := yaml.Unmarshal([]byte(req.Input), &data); err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid YAML: " + err.Error()})
			return
		}
		// Convert YAML-specific types to JSON-compatible
		data = convertYAMLToJSON(data)
		out, err := json.MarshalIndent(data, "", "  ")
		result = string(out)
		convErr = err
	}
	if convErr != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": convErr.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"result": result}})
}

func convertYAMLToJSON(v interface{}) interface{} {
	switch val := v.(type) {
	case map[string]interface{}:
		for k, vv := range val {
			val[k] = convertYAMLToJSON(vv)
		}
		return val
	case map[interface{}]interface{}:
		result := map[string]interface{}{}
		for k, vv := range val {
			result[fmt.Sprintf("%v", k)] = convertYAMLToJSON(vv)
		}
		return result
	case []interface{}:
		for i, vv := range val {
			val[i] = convertYAMLToJSON(vv)
		}
		return val
	}
	return v
}

// RegexTester tests a regex pattern against input text.
func RegexTester(c *gin.Context) {
	var req struct {
		Pattern string `json:"pattern"`
		Text    string `json:"text"`
		Flags   string `json:"flags"` // "g", "i", "m", "gi" etc.
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	pattern := req.Pattern
	if strings.Contains(req.Flags, "i") {
		pattern = "(?i)" + pattern
	}
	if strings.Contains(req.Flags, "m") {
		pattern = "(?m)" + pattern
	}
	re, err := regexp.Compile(pattern)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid regex: " + err.Error()})
		return
	}
	matches := re.FindAllStringSubmatchIndex(req.Text, -1)
	allMatches := re.FindAllString(req.Text, -1)
	groups := re.FindAllStringSubmatch(req.Text, -1)

	matchDetails := []map[string]interface{}{}
	for i, m := range matches {
		detail := map[string]interface{}{
			"match": req.Text[m[0]:m[1]],
			"start": m[0],
			"end":   m[1],
		}
		if i < len(groups) && len(groups[i]) > 1 {
			detail["groups"] = groups[i][1:]
		}
		matchDetails = append(matchDetails, detail)
	}

	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"matches":      allMatches,
		"matchDetails": matchDetails,
		"count":        len(allMatches),
		"isMatch":      len(allMatches) > 0,
		"groupNames":   re.SubexpNames()[1:],
	}})
}

// DiffTool computes the diff between two texts.
func DiffTool(c *gin.Context) {
	var req struct {
		Text1 string `json:"text1"`
		Text2 string `json:"text2"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	dmp := diffmatchpatch.New()
	diffs := dmp.DiffMain(req.Text1, req.Text2, true)
	diffs = dmp.DiffCleanupSemantic(diffs)

	type DiffPart struct {
		Type string `json:"type"`
		Text string `json:"text"`
	}
	parts := make([]DiffPart, len(diffs))
	for i, d := range diffs {
		t := "equal"
		if d.Type == diffmatchpatch.DiffInsert {
			t = "insert"
		} else if d.Type == diffmatchpatch.DiffDelete {
			t = "delete"
		}
		parts[i] = DiffPart{Type: t, Text: d.Text}
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"diffs": parts,
		"html":  dmp.DiffPrettyHtml(diffs),
	}})
}

// ColorConverter converts between color formats.
// (This is also useful server-side for precision.)
func ColorConverter(c *gin.Context) {
	var req struct {
		Color string `json:"color"`
		From  string `json:"from"` // "hex", "rgb", "hsl"
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	var r, g, b float64
	var parseErr error

	switch strings.ToLower(req.From) {
	case "hex":
		hex := strings.TrimPrefix(req.Color, "#")
		if len(hex) == 3 {
			hex = string([]byte{hex[0], hex[0], hex[1], hex[1], hex[2], hex[2]})
		}
		if len(hex) != 6 {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid hex color"})
			return
		}
		rv, _ := strconv.ParseUint(hex[0:2], 16, 8)
		gv, _ := strconv.ParseUint(hex[2:4], 16, 8)
		bv, _ := strconv.ParseUint(hex[4:6], 16, 8)
		r, g, b = float64(rv), float64(gv), float64(bv)
	case "rgb":
		_, parseErr = fmt.Sscanf(req.Color, "rgb(%f,%f,%f)", &r, &g, &b)
		if parseErr != nil {
			_, parseErr = fmt.Sscanf(req.Color, "%f,%f,%f", &r, &g, &b)
		}
	default:
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Unsupported input format"})
		return
	}
	if parseErr != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Failed to parse color: " + parseErr.Error()})
		return
	}

	hexStr := fmt.Sprintf("#%02X%02X%02X", int(r), int(g), int(b))
	h, s, l := rgbToHSL(r/255, g/255, b/255)
	cy, m, y, k := rgbToCMYK(r/255, g/255, b/255)

	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"hex":  hexStr,
		"rgb":  map[string]int{"r": int(r), "g": int(g), "b": int(b)},
		"hsl":  map[string]float64{"h": round(h*360, 1), "s": round(s*100, 1), "l": round(l*100, 1)},
		"cmyk": map[string]float64{"c": round(cy*100, 1), "m": round(m*100, 1), "y": round(y*100, 1), "k": round(k*100, 1)},
	}})
}

func rgbToHSL(r, g, b float64) (h, s, l float64) {
	max := math_max(r, math_max(g, b))
	min := math_min(r, math_min(g, b))
	l = (max + min) / 2
	if max == min {
		return 0, 0, l
	}
	d := max - min
	if l > 0.5 {
		s = d / (2 - max - min)
	} else {
		s = d / (max + min)
	}
	switch max {
	case r:
		h = (g - b) / d
		if g < b {
			h += 6
		}
	case g:
		h = (b-r)/d + 2
	case b:
		h = (r-g)/d + 4
	}
	h /= 6
	return
}

func rgbToCMYK(r, g, b float64) (c, m, y, k float64) {
	k = 1 - math_max(r, math_max(g, b))
	if k == 1 {
		return 0, 0, 0, 1
	}
	c = (1 - r - k) / (1 - k)
	m = (1 - g - k) / (1 - k)
	y = (1 - b - k) / (1 - k)
	return
}

func math_max(a, b float64) float64 {
	if a > b {
		return a
	}
	return b
}
func math_min(a, b float64) float64 {
	if a < b {
		return a
	}
	return b
}
func round(val float64, precision int) float64 {
	p := 1.0
	for i := 0; i < precision; i++ {
		p *= 10
	}
	return float64(int(val*p+0.5)) / p
}

// TimestampConverter converts Unix timestamps to/from human dates.
func TimestampConverter(c *gin.Context) {
	var req struct {
		Value     string `json:"value"`
		Direction string `json:"direction"` // "to-human" or "to-unix"
		Timezone  string `json:"timezone"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}

	loc := time.UTC
	if req.Timezone != "" {
		if l, err := time.LoadLocation(req.Timezone); err == nil {
			loc = l
		}
	}

	if req.Direction == "to-unix" {
		formats := []string{
			time.RFC3339, "2006-01-02 15:04:05", "2006-01-02T15:04:05",
			"01/02/2006", "2006-01-02", time.RFC1123, time.RFC850,
		}
		var t time.Time
		var parseErr error
		for _, f := range formats {
			t, parseErr = time.ParseInLocation(f, req.Value, loc)
			if parseErr == nil {
				break
			}
		}
		if parseErr != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": "Could not parse date: " + req.Value})
			return
		}
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
			"unix":        t.Unix(),
			"unixMs":      t.UnixMilli(),
			"iso8601":     t.UTC().Format(time.RFC3339),
			"humanLocal":  t.In(loc).Format("2006-01-02 15:04:05 MST"),
		}})
		return
	}

	// to-human: parse unix timestamp
	unix, err := strconv.ParseInt(req.Value, 10, 64)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid Unix timestamp: " + req.Value})
		return
	}
	t := time.Unix(unix, 0)
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"utc":        t.UTC().Format(time.RFC3339),
		"local":      t.In(loc).Format("2006-01-02 15:04:05 MST"),
		"relative":   relativeTime(t),
		"rfc1123":    t.UTC().Format(time.RFC1123),
		"dayOfWeek":  t.UTC().Weekday().String(),
	}})
}

func relativeTime(t time.Time) string {
	diff := time.Since(t)
	if diff < 0 {
		diff = -diff
		switch {
		case diff < time.Minute:
			return "in a few seconds"
		case diff < time.Hour:
			return fmt.Sprintf("in %d minutes", int(diff.Minutes()))
		case diff < 24*time.Hour:
			return fmt.Sprintf("in %d hours", int(diff.Hours()))
		default:
			return fmt.Sprintf("in %d days", int(diff.Hours()/24))
		}
	}
	switch {
	case diff < time.Minute:
		return "just now"
	case diff < time.Hour:
		return fmt.Sprintf("%d minutes ago", int(diff.Minutes()))
	case diff < 24*time.Hour:
		return fmt.Sprintf("%d hours ago", int(diff.Hours()))
	default:
		return fmt.Sprintf("%d days ago", int(diff.Hours()/24))
	}
}

// BaseConverter converts numbers between bases.
func BaseConverter(c *gin.Context) {
	var req struct {
		Value string `json:"value"`
		From  int    `json:"from"`
		To    int    `json:"to"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.From == 0 {
		req.From = 10
	}
	n, err := strconv.ParseInt(req.Value, req.From, 64)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid number for base " + strconv.Itoa(req.From)})
		return
	}
	results := map[string]string{
		"decimal": strconv.FormatInt(n, 10),
		"binary":  strconv.FormatInt(n, 2),
		"octal":   strconv.FormatInt(n, 8),
		"hex":     strings.ToUpper(strconv.FormatInt(n, 16)),
	}
	if req.To > 0 {
		results["result"] = strconv.FormatInt(n, req.To)
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": results})
}
