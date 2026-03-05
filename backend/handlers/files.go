package handlers

import (
	"archive/zip"
	"bytes"
	"crypto/md5"
	"crypto/sha256"
	"crypto/sha512"
	"encoding/base64"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"image"
	"image/jpeg"
	"image/png"
	"io"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/pdfcpu/pdfcpu/pkg/api"
	"github.com/rwcarlsen/goexif/exif"
	"golang.org/x/image/draw"
	_ "golang.org/x/image/webp"
	_ "image/gif"
)

// FileHash hashes an uploaded file.
func FileHash(c *gin.Context) {
	file, _, err := c.Request.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No file uploaded"})
		return
	}
	defer file.Close()
	data, err := io.ReadAll(file)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	md5sum := md5.Sum(data)
	sha256sum := sha256.Sum256(data)
	sha512sum := sha512.Sum512(data)
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"size":   len(data),
		"md5":    fmt.Sprintf("%x", md5sum),
		"sha256": fmt.Sprintf("%x", sha256sum),
		"sha512": fmt.Sprintf("%x", sha512sum),
	}})
}

// ImageConvert converts an image to a target format.
func ImageConvert(c *gin.Context) {
	file, header, err := c.Request.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No file uploaded"})
		return
	}
	defer file.Close()
	targetFormat := strings.ToLower(c.PostForm("format"))
	if targetFormat == "" {
		targetFormat = "png"
	}

	img, _, err := image.Decode(file)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Failed to decode image: " + err.Error()})
		return
	}

	var buf bytes.Buffer
	var mimeType string
	switch targetFormat {
	case "jpeg", "jpg":
		mimeType = "image/jpeg"
		err = jpeg.Encode(&buf, img, &jpeg.Options{Quality: 90})
	default:
		targetFormat = "png"
		mimeType = "image/png"
		err = png.Encode(&buf, img)
	}
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}

	origName := strings.TrimSuffix(header.Filename, filepath.Ext(header.Filename))
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"image":    "data:" + mimeType + ";base64," + base64.StdEncoding.EncodeToString(buf.Bytes()),
		"size":     buf.Len(),
		"format":   targetFormat,
		"filename": origName + "." + targetFormat,
	}})
}

// ImageResize resizes an image.
func ImageResize(c *gin.Context) {
	file, header, err := c.Request.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No file uploaded"})
		return
	}
	defer file.Close()

	var width, height int
	fmt.Sscanf(c.PostForm("width"), "%d", &width)
	fmt.Sscanf(c.PostForm("height"), "%d", &height)
	if width <= 0 && height <= 0 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Width or height required"})
		return
	}

	src, _, err := image.Decode(file)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Failed to decode image: " + err.Error()})
		return
	}

	bounds := src.Bounds()
	origW := bounds.Max.X
	origH := bounds.Max.Y

	// Maintain aspect ratio if only one dimension given
	if width == 0 {
		width = origW * height / origH
	}
	if height == 0 {
		height = origH * width / origW
	}

	dst := image.NewRGBA(image.Rect(0, 0, width, height))
	draw.BiLinear.Scale(dst, dst.Bounds(), src, src.Bounds(), draw.Over, nil)

	var buf bytes.Buffer
	if err := png.Encode(&buf, dst); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}

	origName := strings.TrimSuffix(header.Filename, filepath.Ext(header.Filename))
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"image":    "data:image/png;base64," + base64.StdEncoding.EncodeToString(buf.Bytes()),
		"width":    width,
		"height":   height,
		"filename": origName + "_resized.png",
	}})
}

// CSVToJSON converts CSV data to JSON.
func CSVToJSON(c *gin.Context) {
	var input string
	if file, _, err := c.Request.FormFile("file"); err == nil {
		defer file.Close()
		data, _ := io.ReadAll(file)
		input = string(data)
	} else {
		var req struct {
			CSV string `json:"csv"`
		}
		if err := c.ShouldBindJSON(&req); err != nil || req.CSV == "" {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No CSV data provided"})
			return
		}
		input = req.CSV
	}

	reader := csv.NewReader(strings.NewReader(input))
	records, err := reader.ReadAll()
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid CSV: " + err.Error()})
		return
	}
	if len(records) < 1 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Empty CSV"})
		return
	}

	headers := records[0]
	rows := make([]map[string]string, 0, len(records)-1)
	for _, record := range records[1:] {
		row := map[string]string{}
		for i, h := range headers {
			if i < len(record) {
				row[h] = record[i]
			}
		}
		rows = append(rows, row)
	}
	out, _ := json.MarshalIndent(rows, "", "  ")
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"json":    string(out),
		"rows":    len(rows),
		"columns": headers,
	}})
}

// JSONToCSV converts JSON array to CSV.
func JSONToCSV(c *gin.Context) {
	var req struct {
		JSON string `json:"json"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	var records []map[string]interface{}
	if err := json.Unmarshal([]byte(req.JSON), &records); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid JSON array: " + err.Error()})
		return
	}
	if len(records) == 0 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Empty JSON array"})
		return
	}

	// Collect all keys
	keySet := map[string]bool{}
	for _, r := range records {
		for k := range r {
			keySet[k] = true
		}
	}
	headers := make([]string, 0, len(keySet))
	for k := range keySet {
		headers = append(headers, k)
	}

	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	w.Write(headers)
	for _, r := range records {
		row := make([]string, len(headers))
		for i, h := range headers {
			if v, ok := r[h]; ok {
				row[i] = fmt.Sprintf("%v", v)
			}
		}
		w.Write(row)
	}
	w.Flush()
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"csv": buf.String()}})
}

// PDFMerge merges multiple PDF files.
func PDFMerge(c *gin.Context) {
	form, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No files uploaded"})
		return
	}
	files := form.File["files"]
	if len(files) < 2 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "At least 2 PDF files required"})
		return
	}

	// Write files to temp location and collect readers
	readers := make([]io.ReadSeeker, 0, len(files))
	for _, fh := range files {
		f, err := fh.Open()
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": "Failed to open file: " + err.Error()})
			return
		}
		defer f.Close()
		data, err := io.ReadAll(f)
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		readers = append(readers, bytes.NewReader(data))
	}

	var out bytes.Buffer
	if err := api.MergeRaw(readers, &out, false, nil); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "PDF merge failed: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"pdf":      "data:application/pdf;base64," + base64.StdEncoding.EncodeToString(out.Bytes()),
		"size":     out.Len(),
		"filename": "merged.pdf",
	}})
}

// EXIFViewer reads EXIF metadata from an image.
func EXIFViewer(c *gin.Context) {
	file, _, err := c.Request.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No file uploaded"})
		return
	}
	defer file.Close()

	x, err := exif.Decode(file)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "No EXIF data found or invalid file: " + err.Error()})
		return
	}

	data := map[string]interface{}{}
	fields := []exif.FieldName{
		exif.Make, exif.Model, exif.Software, exif.DateTime,
		exif.PixelXDimension, exif.PixelYDimension,
		exif.XResolution, exif.YResolution,
		exif.ExposureTime, exif.FNumber, exif.ISOSpeedRatings,
		exif.FocalLength, exif.Flash, exif.ColorSpace,
		exif.Orientation,
	}
	for _, f := range fields {
		tag, err := x.Get(f)
		if err == nil {
			data[string(f)] = tag.String()
		}
	}

	// GPS
	lat, lon, err := x.LatLong()
	if err == nil {
		data["GPS"] = map[string]float64{"lat": lat, "lon": lon}
	}

	c.JSON(http.StatusOK, gin.H{"success": true, "data": data})
}

// ArchiveCreate creates a ZIP archive from uploaded files.
func ArchiveCreate(c *gin.Context) {
	form, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No files uploaded"})
		return
	}
	files := form.File["files"]
	if len(files) == 0 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "No files uploaded"})
		return
	}

	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	for _, fh := range files {
		f, err := fh.Open()
		if err != nil {
			continue
		}
		w, err := zw.Create(fh.Filename)
		if err != nil {
			f.Close()
			continue
		}
		io.Copy(w, f)
		f.Close()
	}
	zw.Close()

	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"archive":  "data:application/zip;base64," + base64.StdEncoding.EncodeToString(buf.Bytes()),
		"size":     buf.Len(),
		"filename": "archive.zip",
		"files":    len(files),
	}})
}

// ArchiveExtract lists or extracts a ZIP archive.
func ArchiveExtract(c *gin.Context) {
	file, _, err := c.Request.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "No file uploaded"})
		return
	}
	defer file.Close()
	data, err := io.ReadAll(file)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}

	r, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid ZIP: " + err.Error()})
		return
	}

	type FileEntry struct {
		Name    string `json:"name"`
		Size    uint64 `json:"size"`
		IsDir   bool   `json:"isDir"`
		Content string `json:"content,omitempty"`
	}
	entries := make([]FileEntry, 0, len(r.File))
	for _, f := range r.File {
		entry := FileEntry{
			Name:  f.Name,
			Size:  f.UncompressedSize64,
			IsDir: f.FileInfo().IsDir(),
		}
		// Include content for small text files
		if !f.FileInfo().IsDir() && f.UncompressedSize64 < 100*1024 {
			rc, err := f.Open()
			if err == nil {
				content, _ := io.ReadAll(rc)
				rc.Close()
				if isTextContent(content) {
					entry.Content = string(content)
				} else {
					entry.Content = "data:" + http.DetectContentType(content) + ";base64," + base64.StdEncoding.EncodeToString(content)
				}
			}
		}
		entries = append(entries, entry)
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"files": entries,
		"count": len(entries),
	}})
}

func isTextContent(data []byte) bool {
	ct := http.DetectContentType(data)
	return strings.HasPrefix(ct, "text/")
}
