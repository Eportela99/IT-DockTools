# IT Toolbox

```
 _____ _____   _____           _ _
|_   _|_   _| |_   _|__   ___ | | |__   _____  __
  | |   | |     | |/ _ \ / _ \| | '_ \ / _ \ \/ /
  | |   | |     | | (_) | (_) | | |_) | (_) >  <
  |_|   |_|     |_|\___/ \___/|_|_.__/ \___/_/\_\
```

A self-hosted IT Toolbox with **50+ working tools** across networking, cryptography, file processing, code utilities, and system monitoring.

Built as a developer portfolio project demonstrating Go, React, Docker, WebSockets, and real-time streaming.

---

## Features

### Networking
- **Port Scanner** — TCP scan with real-time WebSocket streaming
- **Ping** — ICMP ping with latency chart
- **DNS Lookup** — A, AAAA, MX, TXT, NS, CNAME, PTR
- **WHOIS Lookup** — Domain registration details
- **Traceroute** — Hop-by-hop path streaming
- **HTTP Headers** — Response headers + security grade (A-F)
- **IP Geolocation** — Country, city, ISP, coordinates
- **IP Scanner** — Subnet sweep for live hosts (streaming)
- **SSL/TLS Checker** — Certificate expiry, cipher, SANs
- **Subnet Calculator** — CIDR → network details
- **Reverse DNS** — IP → hostname
- **URL Analyzer** — Parse URL components

### Crypto & Security
- **Hash Generator** — MD5, SHA1, SHA256, SHA512, SHA3-256
- **Text Encryptor** — AES-256-GCM encrypt/decrypt
- **Base64** — Encode/decode (standard, URL-safe, raw)
- **Password Generator** — Cryptographically secure with strength meter
- **JWT Decoder** — Decode header/payload, check expiry
- **Bcrypt** — Hash and verify passwords

### File Tools
- **File Hash Verifier** — MD5, SHA256, SHA512 for uploads
- **Image Converter** — PNG ↔ JPEG ↔ WEBP
- **Image Resizer** — Resize with aspect ratio preservation
- **CSV ↔ JSON** — Bidirectional conversion
- **Archive Tool** — Create/extract ZIP files
- **EXIF Viewer** — Camera, GPS, exposure metadata
- **PDF Merger** — Combine multiple PDFs

### Generators
- **QR Code** — Custom size and error correction
- **Barcode** — Code128 and EAN-13
- **UUID** — v1, v4, v7 in bulk
- **SSH Key Pair** — RSA 2048/4096 and ED25519
- **Cron Builder** — Parse + explain + next 5 run times
- **Lorem Ipsum** — Words, sentences, paragraphs
- **Random Data** — Fake names, emails, phones, addresses

### Developer Tools
- **JSON Formatter** — Format, minify, validate
- **XML Formatter** — Pretty-print + validate
- **YAML ↔ JSON** — Bidirectional conversion
- **Regex Tester** — Live match highlighting + group captures
- **URL Encoder** — Percent-encode/decode
- **HTML Entity** — Encode/decode HTML entities
- **Diff Viewer** — Character-level text diff
- **Color Converter** — HEX ↔ RGB ↔ HSL ↔ CMYK
- **Timestamp Converter** — Unix ↔ human date with timezone
- **Number Base Converter** — Decimal ↔ Binary ↔ Hex ↔ Octal

### Text Tools
- **Case Converter** — UPPER, lower, Title, camelCase, snake_case, kebab-case, PascalCase
- **Word Counter** — Live chars, words, sentences, reading time
- **Duplicate Remover** — Remove + sort duplicate lines
- **Text Diff** — Compare two text blocks
- **Markdown Previewer** — Live preview

### System Tools
- **HTTP Request Tester** — Mini Postman (server-side, no CORS issues)
- **Webhook Tester** — Real-time payload capture via WebSocket
- **Docker Info** — Running containers, images, volumes
- **System Stats** — Live CPU, RAM, disk with history chart

---

## Quick Start

```bash
git clone <repo-url>
cd IT-DockTools
docker compose up --build
```

Open http://localhost:8888

> **Note:** The first build downloads Go and Node dependencies; subsequent builds use the Docker layer cache.

**Ctrl+K** opens the command palette to jump to any tool.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `GIN_MODE` | `release` | Set to `debug` for verbose logging |
| `PORT` | `8080` | Backend listen port |

---

## Docker Capabilities

| Capability | Tool | Why |
|---|---|---|
| `NET_RAW` | Port Scanner, Ping, IP Scanner | Required for ICMP and raw socket operations |
| `NET_ADMIN` | IP Scanner | Network interface operations |
| `/var/run/docker.sock` | Docker Info | Read-only access to list containers |

> For production/public deployments, consider removing `NET_RAW` if you don't need ping/traceroute, and removing the Docker socket mount if you don't need Docker Info.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Go 1.22, Gin, gorilla/websocket |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Real-time | WebSockets (streaming port scan, ping, traceroute) |
| Container | Docker + Docker Compose |
| Reverse Proxy | Nginx |

---

## Development (without Docker)

**Backend:**
```bash
cd backend
go mod tidy
go run .
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` and `/ws` to `localhost:8080`.

---

## Architecture Notes

- **Rate limiting:** 100 requests/minute per IP (in-memory)
- **Streaming:** Port scanner, ping, traceroute, IP scanner, and webhook tester use WebSocket streaming
- **Security:** Input validation on all endpoints, CORS configured, no credentials stored
- **File uploads:** Processed in memory, never written to disk
- **Webhook tester:** Generates UUID endpoints that auto-expire after 1 hour

---

## Portfolio Context

This project demonstrates:
- **Go** — HTTP server, goroutines, WebSocket streaming, crypto/TLS, image processing
- **React + TypeScript** — Component architecture, hooks, real-time UI
- **Docker** — Multi-stage builds, compose orchestration, capability management
- **Networking** — TCP scanning, DNS resolution, SSL inspection, CIDR math
- **WebSockets** — Bidirectional real-time communication
- **Security** — AES-256-GCM, bcrypt, SSH key generation, JWT handling

---

## Contributing

Pull requests welcome. For major changes, open an issue first.
