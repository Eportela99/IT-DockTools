package handlers

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/ed25519"
	"crypto/md5"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha1"
	"crypto/sha256"
	"crypto/sha512"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/crypto/sha3"
	"golang.org/x/crypto/ssh"
)

// HashGenerator computes hashes of input text.
func HashGenerator(c *gin.Context) {
	var req struct {
		Text      string `json:"text"`
		Algorithm string `json:"algorithm"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	data := []byte(req.Text)

	if req.Algorithm == "" || req.Algorithm == "all" {
		md5sum := md5.Sum(data)
		sha1sum := sha1.Sum(data)
		sha256sum := sha256.Sum256(data)
		sha512sum := sha512.Sum512(data)
		sha3h := sha3.New256()
		sha3h.Write(data)
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
			"md5":      fmt.Sprintf("%x", md5sum),
			"sha1":     fmt.Sprintf("%x", sha1sum),
			"sha256":   fmt.Sprintf("%x", sha256sum),
			"sha512":   fmt.Sprintf("%x", sha512sum),
			"sha3-256": fmt.Sprintf("%x", sha3h.Sum(nil)),
		}})
		return
	}

	var result string
	switch strings.ToLower(req.Algorithm) {
	case "md5":
		s := md5.Sum(data)
		result = fmt.Sprintf("%x", s)
	case "sha1":
		s := sha1.Sum(data)
		result = fmt.Sprintf("%x", s)
	case "sha256":
		s := sha256.Sum256(data)
		result = fmt.Sprintf("%x", s)
	case "sha512":
		s := sha512.Sum512(data)
		result = fmt.Sprintf("%x", s)
	case "sha3-256":
		h := sha3.New256()
		h.Write(data)
		result = fmt.Sprintf("%x", h.Sum(nil))
	default:
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Unknown algorithm: " + req.Algorithm})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{req.Algorithm: result}})
}

// Encrypt encrypts text with AES-256-GCM.
func Encrypt(c *gin.Context) {
	var req struct {
		Text string `json:"text"`
		Key  string `json:"key"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	keyHash := sha256.Sum256([]byte(req.Key))
	block, err := aes.NewCipher(keyHash[:])
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	ciphertext := gcm.Seal(nonce, nonce, []byte(req.Text), nil)
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
		"ciphertext": base64.StdEncoding.EncodeToString(ciphertext),
		"algorithm":  "AES-256-GCM",
	}})
}

// Decrypt decrypts AES-256-GCM ciphertext.
func Decrypt(c *gin.Context) {
	var req struct {
		Ciphertext string `json:"ciphertext"`
		Key        string `json:"key"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	keyHash := sha256.Sum256([]byte(req.Key))
	data, err := base64.StdEncoding.DecodeString(req.Ciphertext)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid base64: " + err.Error()})
		return
	}
	block, err := aes.NewCipher(keyHash[:])
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	ns := gcm.NonceSize()
	if len(data) < ns {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Ciphertext too short"})
		return
	}
	plaintext, err := gcm.Open(nil, data[:ns], data[ns:], nil)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Decryption failed (wrong key?)"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"plaintext": string(plaintext)}})
}

// Base64Tool encodes or decodes base64.
func Base64Tool(c *gin.Context) {
	var req struct {
		Text   string `json:"text"`
		Action string `json:"action"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Action == "decode" {
		decoded, err := base64.StdEncoding.DecodeString(req.Text)
		if err != nil {
			decoded, err = base64.URLEncoding.DecodeString(req.Text)
		}
		if err != nil {
			// Try raw
			decoded, err = base64.RawStdEncoding.DecodeString(req.Text)
		}
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid base64: " + err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{"result": string(decoded)}})
	} else {
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
			"result":    base64.StdEncoding.EncodeToString([]byte(req.Text)),
			"urlSafe":   base64.URLEncoding.EncodeToString([]byte(req.Text)),
			"raw":       base64.RawStdEncoding.EncodeToString([]byte(req.Text)),
		}})
	}
}

// PasswordGenerator generates a random password.
func PasswordGenerator(c *gin.Context) {
	var req struct {
		Length           int  `json:"length"`
		Uppercase        bool `json:"uppercase"`
		Lowercase        bool `json:"lowercase"`
		Numbers          bool `json:"numbers"`
		Symbols          bool `json:"symbols"`
		ExcludeAmbiguous bool `json:"excludeAmbiguous"`
		Count            int  `json:"count"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Length <= 0 || req.Length > 256 {
		req.Length = 16
	}
	if req.Count <= 0 || req.Count > 50 {
		req.Count = 1
	}
	if !req.Uppercase && !req.Lowercase && !req.Numbers && !req.Symbols {
		req.Uppercase = true
		req.Lowercase = true
		req.Numbers = true
	}

	charset := ""
	if req.Uppercase {
		if req.ExcludeAmbiguous {
			charset += "ABCDEFGHJKLMNPQRSTUVWXYZ"
		} else {
			charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
		}
	}
	if req.Lowercase {
		if req.ExcludeAmbiguous {
			charset += "abcdefghjkmnpqrstuvwxyz"
		} else {
			charset += "abcdefghijklmnopqrstuvwxyz"
		}
	}
	if req.Numbers {
		if req.ExcludeAmbiguous {
			charset += "23456789"
		} else {
			charset += "0123456789"
		}
	}
	if req.Symbols {
		charset += "!@#$%^&*()_+-=[]{}|;:,.<>?"
	}

	passwords := make([]string, req.Count)
	for i := range passwords {
		pass := make([]byte, req.Length)
		for j := range pass {
			n, _ := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
			pass[j] = charset[n.Int64()]
		}
		passwords[i] = string(pass)
	}

	strength := calcStrength(passwords[0])
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"passwords": passwords,
		"password":  passwords[0],
		"strength":  strength,
	}})
}

func calcStrength(p string) map[string]interface{} {
	score := 0
	if len(p) >= 8 {
		score++
	}
	if len(p) >= 12 {
		score++
	}
	if len(p) >= 16 {
		score++
	}
	if strings.ContainsAny(p, "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
		score++
	}
	if strings.ContainsAny(p, "abcdefghijklmnopqrstuvwxyz") {
		score++
	}
	if strings.ContainsAny(p, "0123456789") {
		score++
	}
	if strings.ContainsAny(p, "!@#$%^&*()_+-=[]{}|;:,.<>?") {
		score += 2
	}
	label := "Weak"
	switch {
	case score >= 7:
		label = "Very Strong"
	case score >= 5:
		label = "Strong"
	case score >= 3:
		label = "Medium"
	}
	return map[string]interface{}{"score": score, "label": label}
}

// JWTDecoder decodes a JWT without verifying the signature.
func JWTDecoder(c *gin.Context) {
	var req struct {
		Token string `json:"token"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	parts := strings.Split(strings.TrimSpace(req.Token), ".")
	if len(parts) != 3 {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid JWT: expected 3 parts"})
		return
	}
	decode := func(s string) (map[string]interface{}, error) {
		padding := (4 - len(s)%4) % 4
		s += strings.Repeat("=", padding)
		data, err := base64.URLEncoding.DecodeString(s)
		if err != nil {
			return nil, err
		}
		var m map[string]interface{}
		return m, json.Unmarshal(data, &m)
	}
	header, err := decode(parts[0])
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid header: " + err.Error()})
		return
	}
	payload, err := decode(parts[1])
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": "Invalid payload: " + err.Error()})
		return
	}
	result := map[string]interface{}{
		"header":    header,
		"payload":   payload,
		"signature": parts[2],
		"expired":   false,
	}
	if exp, ok := payload["exp"]; ok {
		if v, ok := exp.(float64); ok {
			t := time.Unix(int64(v), 0)
			result["expired"] = time.Now().After(t)
			result["expiresAt"] = t.Format(time.RFC3339)
		}
	}
	if iat, ok := payload["iat"]; ok {
		if v, ok := iat.(float64); ok {
			result["issuedAt"] = time.Unix(int64(v), 0).Format(time.RFC3339)
		}
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": result})
}

// BcryptTool hashes or verifies bcrypt passwords.
func BcryptTool(c *gin.Context) {
	var req struct {
		Text   string `json:"text"`
		Hash   string `json:"hash"`
		Cost   int    `json:"cost"`
		Action string `json:"action"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	if req.Cost < 4 || req.Cost > 14 {
		req.Cost = 10
	}
	if req.Action == "verify" {
		err := bcrypt.CompareHashAndPassword([]byte(req.Hash), []byte(req.Text))
		c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]bool{"match": err == nil}})
		return
	}
	hashed, err := bcrypt.GenerateFromPassword([]byte(req.Text), req.Cost)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]interface{}{
		"hash": string(hashed), "cost": req.Cost,
	}})
}

// SSHKeyGenerator generates SSH key pairs.
func SSHKeyGenerator(c *gin.Context) {
	var req struct {
		Type string `json:"type"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
		return
	}
	var privateKeyPEM, publicKeyStr string

	switch req.Type {
	case "ed25519":
		pubKey, privKey, err := ed25519.GenerateKey(rand.Reader)
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		privPEM, err := ssh.MarshalPrivateKey(privKey, "")
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		privateKeyPEM = string(pem.EncodeToMemory(privPEM))
		sshPub, err := ssh.NewPublicKey(pubKey)
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		publicKeyStr = string(ssh.MarshalAuthorizedKey(sshPub))
	default:
		bits := 2048
		if req.Type == "rsa4096" {
			bits = 4096
		}
		privKey, err := rsa.GenerateKey(rand.Reader, bits)
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		privateKeyPEM = string(pem.EncodeToMemory(&pem.Block{
			Type:  "RSA PRIVATE KEY",
			Bytes: x509.MarshalPKCS1PrivateKey(privKey),
		}))
		sshPub, err := ssh.NewPublicKey(&privKey.PublicKey)
		if err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
		publicKeyStr = string(ssh.MarshalAuthorizedKey(sshPub))
		if req.Type == "" {
			req.Type = "rsa2048"
		}
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": map[string]string{
		"privateKey": privateKeyPEM,
		"publicKey":  publicKeyStr,
		"type":       req.Type,
	}})
}
