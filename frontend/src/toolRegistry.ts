import { Tool } from './types'

export const TOOLS: Tool[] = [
  // Network
  { id: 'port-scanner',     name: 'Port Scanner',          description: 'Scan open TCP ports on a host',          category: 'network',     tags: ['tcp','scan','security'] },
  { id: 'ping',             name: 'Ping',                  description: 'ICMP ping with latency chart',           category: 'network',     tags: ['icmp','latency'] },
  { id: 'dns-lookup',       name: 'DNS Lookup',            description: 'Query A, MX, TXT, NS, CNAME records',   category: 'network',     tags: ['dns','domain'] },
  { id: 'whois',            name: 'WHOIS Lookup',          description: 'Domain registration details',            category: 'network',     tags: ['whois','domain','registrar'] },
  { id: 'traceroute',       name: 'Traceroute',            description: 'Hop-by-hop network path',               category: 'network',     tags: ['route','hops','latency'] },
  { id: 'http-headers',     name: 'HTTP Headers',          description: 'Inspect headers + security grade',       category: 'network',     tags: ['http','headers','security'] },
  { id: 'ip-geolocation',   name: 'IP Geolocation',        description: 'Country, city, ISP for any IP',         category: 'network',     tags: ['geoip','ip','location'] },
  { id: 'ip-scanner',       name: 'IP Scanner',            description: 'Sweep a CIDR range for live hosts',     category: 'network',     tags: ['subnet','scan','cidr'] },
  { id: 'ssl-checker',      name: 'SSL/TLS Checker',       description: 'Certificate expiry, cipher, SANs',      category: 'network',     tags: ['ssl','tls','certificate'] },
  { id: 'subnet-calculator',name: 'Subnet Calculator',     description: 'CIDR → network details',                category: 'network',     tags: ['cidr','subnet','network'] },
  { id: 'reverse-dns',      name: 'Reverse DNS',           description: 'Resolve IP to hostname',                category: 'network',     tags: ['rdns','ptr','dns'] },
  { id: 'url-analyzer',     name: 'URL Analyzer',          description: 'Parse and break down URL components',   category: 'network',     tags: ['url','parse','components'] },
  // Crypto
  { id: 'hash-generator',   name: 'Hash Generator',        description: 'MD5, SHA1, SHA256, SHA512, SHA3-256',   category: 'crypto',      tags: ['hash','md5','sha256','sha512'] },
  { id: 'text-encryptor',   name: 'Text Encryptor',        description: 'AES-256-GCM encrypt/decrypt',           category: 'crypto',      tags: ['aes','encrypt','decrypt'] },
  { id: 'base64',           name: 'Base64',                description: 'Encode / decode Base64',                category: 'crypto',      tags: ['base64','encode','decode'] },
  { id: 'password-gen',     name: 'Password Generator',    description: 'Secure random passwords with meter',    category: 'crypto',      tags: ['password','random','security'] },
  { id: 'jwt-decoder',      name: 'JWT Decoder',           description: 'Decode JWT header and payload',         category: 'crypto',      tags: ['jwt','token','auth'] },
  { id: 'bcrypt',           name: 'Bcrypt',                description: 'Hash and verify bcrypt passwords',      category: 'crypto',      tags: ['bcrypt','password','hash'] },
  // Files
  { id: 'file-hash',        name: 'File Hash Verifier',    description: 'MD5, SHA256, SHA512 for files',         category: 'files',       tags: ['hash','file','md5','sha256'] },
  { id: 'image-converter',  name: 'Image Converter',       description: 'Convert PNG ↔ JPEG ↔ WEBP',            category: 'files',       tags: ['image','convert','png','jpeg'] },
  { id: 'image-resizer',    name: 'Image Resizer',         description: 'Resize images to any dimension',        category: 'files',       tags: ['image','resize','scale'] },
  { id: 'csv-json',         name: 'CSV ↔ JSON',            description: 'Convert between CSV and JSON',          category: 'files',       tags: ['csv','json','convert'] },
  { id: 'archive-tool',     name: 'Archive Tool',          description: 'Create/extract ZIP archives',           category: 'files',       tags: ['zip','archive','compress'] },
  { id: 'exif-viewer',      name: 'EXIF Viewer',           description: 'View image metadata (GPS, camera…)',    category: 'files',       tags: ['exif','metadata','image'] },
  { id: 'pdf-merger',       name: 'PDF Merger',            description: 'Merge multiple PDFs into one',          category: 'files',       tags: ['pdf','merge','document'] },
  // Generators
  { id: 'qr-generator',     name: 'QR Code Generator',     description: 'Generate QR codes as PNG',              category: 'generators',  tags: ['qr','qrcode','barcode'] },
  { id: 'barcode-gen',      name: 'Barcode Generator',     description: 'Code128 and EAN-13 barcodes',           category: 'generators',  tags: ['barcode','code128','ean13'] },
  { id: 'uuid-generator',   name: 'UUID Generator',        description: 'Generate v1, v4, v7 UUIDs in bulk',    category: 'generators',  tags: ['uuid','guid','random'] },
  { id: 'ssh-keygen',       name: 'SSH Key Generator',     description: 'RSA 2048/4096, ED25519 key pairs',      category: 'generators',  tags: ['ssh','keys','rsa','ed25519'] },
  { id: 'cron-builder',     name: 'Cron Builder',          description: 'Build and explain cron expressions',    category: 'generators',  tags: ['cron','schedule','linux'] },
  { id: 'lorem-ipsum',      name: 'Lorem Ipsum',           description: 'Generate placeholder text',             category: 'generators',  tags: ['lorem','placeholder','text'] },
  { id: 'random-data',      name: 'Random Data',           description: 'Fake names, emails, addresses',         category: 'generators',  tags: ['fake','random','data','testing'] },
  // Dev Tools
  { id: 'json-formatter',   name: 'JSON Formatter',        description: 'Format, minify and validate JSON',      category: 'devtools',    tags: ['json','format','validate'] },
  { id: 'xml-formatter',    name: 'XML Formatter',         description: 'Pretty-print and validate XML',         category: 'devtools',    tags: ['xml','format'] },
  { id: 'yaml-converter',   name: 'YAML ↔ JSON',           description: 'Convert YAML and JSON bidirectionally', category: 'devtools',    tags: ['yaml','json','convert'] },
  { id: 'regex-tester',     name: 'Regex Tester',          description: 'Test regex with live match highlights', category: 'devtools',    tags: ['regex','regexp','pattern'] },
  { id: 'url-encoder',      name: 'URL Encoder',           description: 'Encode and decode URL components',      category: 'devtools',    tags: ['url','encode','decode','percent'] },
  { id: 'html-entity',      name: 'HTML Entity',           description: 'Encode/decode HTML entities',           category: 'devtools',    tags: ['html','entity','encode'] },
  { id: 'diff-viewer',      name: 'Diff Viewer',           description: 'Line-by-line text diff with colors',   category: 'devtools',    tags: ['diff','compare','text'] },
  { id: 'color-converter',  name: 'Color Converter',       description: 'HEX ↔ RGB ↔ HSL ↔ CMYK',              category: 'devtools',    tags: ['color','hex','rgb','hsl'] },
  { id: 'timestamp',        name: 'Timestamp Converter',   description: 'Unix ↔ human date with timezone',      category: 'devtools',    tags: ['unix','timestamp','date','time'] },
  { id: 'base-converter',   name: 'Number Base Converter', description: 'Decimal ↔ Binary ↔ Hex ↔ Octal',       category: 'devtools',    tags: ['binary','hex','decimal','octal'] },
  // Text
  { id: 'case-converter',   name: 'Case Converter',        description: 'UPPER, lower, Title, camelCase…',       category: 'text',        tags: ['case','text','string'] },
  { id: 'word-counter',     name: 'Word Counter',          description: 'Count words, chars, reading time',      category: 'text',        tags: ['word','count','characters'] },
  { id: 'deduplicate',      name: 'Deduplicate Lines',     description: 'Remove duplicate lines from text',      category: 'text',        tags: ['dedupe','duplicate','lines'] },
  { id: 'text-diff',        name: 'Text Diff',             description: 'Compare two text blocks',               category: 'text',        tags: ['diff','compare','text'] },
  { id: 'markdown',         name: 'Markdown Previewer',    description: 'Live Markdown → HTML preview',          category: 'text',        tags: ['markdown','preview','html'] },
  // System
  { id: 'http-tester',      name: 'HTTP Request Tester',   description: 'Test HTTP endpoints (mini Postman)',    category: 'system',      tags: ['http','request','api','postman'] },
  { id: 'webhook-tester',   name: 'Webhook Tester',        description: 'Receive and inspect webhook payloads', category: 'system',      tags: ['webhook','listener','http'] },
  { id: 'docker-info',      name: 'Docker Info',           description: 'Running containers, images, volumes',   category: 'system',      tags: ['docker','containers','images'] },
  { id: 'system-stats',     name: 'System Stats',          description: 'Live CPU, RAM, disk usage',             category: 'system',      tags: ['cpu','memory','disk','stats'] },
]

export const CATEGORY_LABELS: Record<string, string> = {
  network:    'Networking',
  crypto:     'Crypto & Security',
  files:      'File Tools',
  generators: 'Generators',
  devtools:   'Developer Tools',
  text:       'Text Tools',
  system:     'System Tools',
}

export const CATEGORY_ORDER = ['network', 'crypto', 'files', 'generators', 'devtools', 'text', 'system']

export function getToolById(id: string): Tool | undefined {
  return TOOLS.find(t => t.id === id)
}

export function getToolsByCategory(category: string): Tool[] {
  return TOOLS.filter(t => t.category === category)
}
