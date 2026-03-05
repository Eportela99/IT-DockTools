# Claude Code Prompt — Docker IT Toolbox (Go + React)

## Project Overview

Build a full-stack **Docker-based IT Toolbox web application** for a developer portfolio. The app should look stunning, feel professional, and be packed with genuinely useful IT tools. Think of it as a self-hosted, open-source alternative to tools like CyberChef, MXToolbox, and similar utilities — all in one place.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | **Go 1.22+** with `net/http` or **Gin** framework |
| Frontend | **React 18 + TypeScript** with **Vite** |
| Styling | **Tailwind CSS** + custom CSS for terminal aesthetics |
| Real-time | **WebSockets** (gorilla/websocket on backend) |
| Containerization | **Docker + Docker Compose** |
| Reverse Proxy | **Nginx** (serving React build + proxying API) |

---

## Project Structure

```
it-toolbox/
├── backend/
│   ├── main.go
│   ├── go.mod
│   ├── go.sum
│   ├── handlers/
│   │   ├── network.go
│   │   ├── crypto.go
│   │   ├── files.go
│   │   ├── generators.go
│   │   ├── devtools.go
│   │   └── system.go
│   └── utils/
│       └── helpers.go
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── components/
│       │   ├── Layout/
│       │   │   ├── Sidebar.tsx
│       │   │   ├── TopBar.tsx
│       │   │   └── ToolPanel.tsx
│       │   ├── tools/
│       │   │   ├── network/
│       │   │   ├── crypto/
│       │   │   ├── files/
│       │   │   ├── generators/
│       │   │   └── devtools/
│       │   └── ui/
│       │       ├── Terminal.tsx
│       │       ├── Button.tsx
│       │       ├── Input.tsx
│       │       └── Badge.tsx
│       ├── hooks/
│       │   ├── useWebSocket.ts
│       │   └── useApi.ts
│       └── types/
│           └── index.ts
├── nginx/
│   └── nginx.conf
├── Dockerfile.backend
├── Dockerfile.frontend
└── docker-compose.yml
```

---

## UI / UX Design Requirements

### Aesthetic Direction
- **Dark terminal/hacker theme** — deep blacks, dark grays, with electric green (`#00FF41`) or cyan (`#00D4FF`) as the primary accent
- **Monospace font** for all tool inputs/outputs (JetBrains Mono or Fira Code via Google Fonts)
- **Sans-serif font** for UI labels and navigation (e.g., IBM Plex Sans or Space Mono)
- Subtle **scanline or grid texture** on the background
- **Glowing borders** and box shadows on cards (neon glow effect)
- Smooth **fade-in animations** when switching tools
- All tool outputs should render in a **terminal-style output box** with a blinking cursor animation while loading

### Layout
- **Left sidebar** — collapsible, shows tool categories with icons (use lucide-react icons)
- **Main panel** — tool interface with input on top, output on bottom
- **Top bar** — app name/logo, GitHub link, Docker status badge
- Responsive: works on desktop and tablet

### Color Palette
```
Background:     #0a0a0f
Surface:        #111118
Border:         #1e1e2e
Accent Green:   #00FF41
Accent Cyan:    #00D4FF
Accent Purple:  #BD93F9
Text Primary:   #F8F8F2
Text Muted:     #6272A4
Error:          #FF5555
Warning:        #FFB86C
Success:        #50FA7B
```

---

## Tools to Implement

### 🌐 Networking Tools
1. **Port Scanner** — scan IP/hostname for open ports, show service names, stream results via WebSocket
2. **Ping Tool** — ICMP ping with latency graph, packet loss %
3. **DNS Lookup** — query A, AAAA, MX, CNAME, TXT, NS, PTR records
4. **WHOIS Lookup** — domain registration details
5. **Traceroute** — hop-by-hop path with latency, stream via WebSocket
6. **HTTP Headers Inspector** — fetch and display response headers, grade security headers (A-F score)
7. **IP Geolocation** — show country, city, ISP, coordinates for any IP
8. **IP Scanner (Subnet Sweep)** — scan a CIDR range (e.g. 192.168.1.0/24), discover live hosts, hostnames, open ports — stream results in real-time via WebSocket. Requires `NET_RAW` capability in Docker.
9. **SSL/TLS Certificate Checker** — expiry date, issuer, cipher, SANs
10. **Subnet Calculator** — CIDR input → network address, broadcast, usable IPs, mask
11. **Reverse DNS Lookup** — IP → hostname
12. **URL Analyzer** — parse and break down URL components

### 🔐 Cryptography & Security
13. **Hash Generator** — MD5, SHA1, SHA256, SHA512, SHA3-256 from text or file upload
14. **Text Encryptor/Decryptor** — AES-256-GCM, with key input
15. **Base64 Encode/Decode** — text and file support
16. **Password Generator** — length, symbols, numbers, exclude ambiguous, strength meter
17. **JWT Decoder** — paste JWT → show header, payload, expiry status (no secret needed for decode)
18. **Bcrypt Hash Generator** — with cost factor selector

### 📁 File Tools
19. **File Hash Verifier** — upload file → get MD5, SHA256, SHA512
20. **Image Converter** — upload PNG/JPG/WEBP → convert to another format (use Go's image package)
21. **Image Resizer** — upload + set width/height → download resized image
22. **CSV ↔ JSON Converter** — paste or upload CSV, get JSON and vice versa
23. **Archive Tool** — upload files → download as .zip; upload .zip → list contents + extract
24. **EXIF Metadata Viewer** — upload image → show all metadata (GPS, camera, date)
25. **PDF Merger** — upload multiple PDFs → download merged (use pdfcpu Go library)

### 🔳 Generators
26. **QR Code Generator** — text, URL, WiFi, vCard modes; download as PNG (use go-qrcode)
27. **Barcode Generator** — Code128, EAN-13 (use boombuler/barcode)
28. **UUID Generator** — v1, v4, v7; bulk generate; copy all
29. **SSH Key Pair Generator** — RSA 2048/4096, ED25519; download pub + private
30. **Cron Expression Builder** — visual builder → cron string + human readable explanation + next 5 run times
31. **Lorem Ipsum Generator** — words, sentences, paragraphs, HTML mode
32. **Random Data Generator** — names, emails, phone numbers, addresses, credit card (fake), bulk export CSV

### 🧰 Developer Tools
33. **JSON Formatter/Validator** — pretty print, minify, validate, tree view
34. **XML Formatter** — pretty print + validate
35. **YAML ↔ JSON Converter** — bidirectional
36. **Regex Tester** — pattern + test string, highlight matches, group captures, flags selector
37. **URL Encoder/Decoder** — full URL and component encoding
38. **HTML Entity Encoder/Decoder**
39. **Diff Viewer** — paste two texts, see line-by-line diff with color highlighting
40. **Color Converter** — HEX ↔ RGB ↔ HSL ↔ CMYK with color preview
41. **Unix Timestamp Converter** — Unix ↔ human date, timezone selector, relative time
42. **Number Base Converter** — decimal ↔ binary ↔ hex ↔ octal

### 📊 Text Tools
43. **Text Case Converter** — UPPER, lower, Title, camelCase, snake_case, kebab-case, PascalCase
44. **Word & Character Counter** — live count of chars, words, sentences, paragraphs, reading time
45. **Duplicate Line Remover** — paste text → remove dupes, sort option
46. **Text Diff** — compare two blocks of text
47. **Markdown Previewer** — live preview with GitHub-style styling

### 🖥️ System Tools
48. **HTTP Request Tester** — mini Postman: URL, method, headers, body → see response (Go makes the request server-side to avoid CORS)
49. **Webhook Tester** — generates a unique endpoint URL, shows incoming webhook payloads in real-time via WebSocket
50. **Docker Info** — show running containers, images, volumes via Docker socket (mount `/var/run/docker.sock`)
51. **System Stats** — live CPU, RAM, disk usage of the container itself

---

## Backend API Design

### REST Endpoints
```
POST /api/network/portscan          # body: {host, ports}
POST /api/network/dns               # body: {domain, type}
POST /api/network/whois             # body: {domain}
POST /api/network/http-headers      # body: {url}
POST /api/network/ssl               # body: {host}
POST /api/network/subnet            # body: {cidr}
POST /api/network/geoip             # body: {ip}
POST /api/crypto/hash               # body: {text, algorithm}
POST /api/crypto/encrypt            # body: {text, key, algorithm}
POST /api/crypto/decrypt            # body: {ciphertext, key, algorithm}
POST /api/crypto/base64             # body: {text, action}
POST /api/crypto/password           # body: {length, options}
POST /api/crypto/jwt                # body: {token}
POST /api/generators/qrcode         # body: {content, type}
POST /api/generators/uuid           # body: {version, count}
POST /api/generators/ssh-keys       # body: {type, bits}
POST /api/generators/cron           # body: {expression}
POST /api/devtools/json-format      # body: {json}
POST /api/devtools/regex            # body: {pattern, text, flags}
POST /api/devtools/diff             # body: {text1, text2}
POST /api/devtools/color            # body: {color, from}
POST /api/devtools/timestamp        # body: {value, direction}
POST /api/text/case                 # body: {text, targetCase}
POST /api/text/count                # body: {text}
POST /api/system/http-request       # body: {url, method, headers, body}
GET  /api/system/stats              # live system stats
GET  /api/system/docker             # docker container list

# File upload endpoints
POST /api/files/hash                # multipart file upload
POST /api/files/image-convert       # multipart: file + target format
POST /api/files/image-resize        # multipart: file + width + height
POST /api/files/csv-to-json         # multipart or body
POST /api/files/pdf-merge           # multipart: multiple files
POST /api/files/exif                # multipart file
```

### WebSocket Endpoints (streaming)
```
WS /ws/portscan      # streams port scan results as they come in
WS /ws/ipscan        # streams IP subnet scan results host by host
WS /ws/ping          # streams ping results packet by packet
WS /ws/traceroute    # streams hops as they're discovered
WS /ws/webhook/:id   # streams incoming webhook payloads
```

### WebSocket Message Format
```json
{
  "type": "result | error | progress | done",
  "data": {},
  "message": "string",
  "progress": 45
}
```

---

## Docker Configuration

### docker-compose.yml Requirements
```yaml
# Backend service needs:
cap_add:
  - NET_RAW          # for ICMP ping and IP scanning
  - NET_ADMIN        # for network interface tools
network_mode: host   # OR bridge with proper port mapping

# Volumes:
- /var/run/docker.sock:/var/run/docker.sock:ro   # for Docker info tool

# Webhook tester needs a stable public URL hint — document this
```

### Dockerfiles
- **Backend**: Multi-stage Go build — builder stage compiles binary, final stage is `scratch` or `alpine`
- **Frontend**: Multi-stage — Node build stage, then Nginx serves the static files
- Everything should build with just `docker compose up --build`

---

## Go Dependencies (go.mod)

```
github.com/gin-gonic/gin              # HTTP framework
github.com/gorilla/websocket          # WebSockets
github.com/gin-contrib/cors           # CORS middleware
github.com/yeqown/go-qrcode/v2        # QR code generation
github.com/boombuler/barcode          # Barcode generation
github.com/google/uuid                # UUID generation
golang.org/x/crypto                   # bcrypt, SSH keys
github.com/pdfcpu/pdfcpu             # PDF operations
github.com/rwcarlsen/goexif/exif      # EXIF metadata
github.com/shirou/gopsutil/v3         # System stats
github.com/likexian/whois             # WHOIS lookups
github.com/likexian/whois-parser      # Parse WHOIS response
```

---

## Frontend Dependencies (package.json)

```
react + react-dom + typescript
vite
tailwindcss + autoprefixer + postcss
lucide-react                  # icons
react-router-dom              # routing between tools
@monaco-editor/react          # code editor for JSON/Regex/Diff tools
react-syntax-highlighter      # syntax highlighting
recharts                      # charts for ping latency, system stats
react-dropzone                # file upload drag & drop
react-hot-toast               # notifications
framer-motion                 # animations
```

---

## Key Implementation Details

### Real-time Streaming Pattern (WebSocket)
When a tool takes time (port scan, IP scan, ping, traceroute), the backend should:
1. Accept WebSocket connection
2. Start the operation in a goroutine
3. Stream results as JSON messages via the WebSocket channel
4. Send a `done` message when complete
5. Handle client disconnection gracefully

### Error Handling
- All API responses: `{ success: bool, data: any, error: string }`
- Frontend shows errors in a red terminal-style alert box
- Backend logs all errors with timestamps

### Security Considerations (document these in README)
- Rate limiting on all endpoints (100 req/min per IP using in-memory limiter)
- Input validation and sanitization on all inputs
- CORS configured to only allow same-origin by default
- The app is designed for internal/homelab use — add basic auth if exposed publicly
- Document the `NET_RAW` capability requirement and its implications

---

## README Requirements

The README.md must include:
- Project screenshot or ASCII art logo
- Feature list with emojis organized by category
- Quick start: `git clone` → `docker compose up --build` → open browser
- Environment variables table
- Docker capability explanation (`NET_RAW`, Docker socket)
- Tool API documentation (brief)
- Contributing guide
- Portfolio context: what this demonstrates (Go, Docker, WebSockets, React, networking)

---

## Quality Bar

- **No placeholder UI** — every tool must actually work end-to-end
- **Loading states** on every async operation
- **Error states** with helpful messages
- **Copy to clipboard** button on every output
- **Download button** where applicable (QR codes, converted files, generated keys)
- Mobile-friendly layout (sidebar collapses to bottom nav on small screens)
- All tools accessible via URL (e.g., `/tools/port-scanner`, `/tools/qr-generator`)
- Keyboard shortcut: `Ctrl+K` opens a command palette to jump to any tool

---

## Stretch Goals (implement if time allows)
- Dark/light theme toggle
- Tool history (last 10 results per tool, stored in localStorage)
- Shareable result URLs (encode result in URL hash)
- CLI mode — the Go binary can also run as a CLI tool with flags
- API key authentication for the REST endpoints
- Prometheus metrics endpoint (`/metrics`)
