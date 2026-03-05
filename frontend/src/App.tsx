import React, { Suspense, lazy, useState } from 'react'
import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import Sidebar from './components/Layout/Sidebar'
import TopBar from './components/Layout/TopBar'
import CommandPalette from './components/CommandPalette'

// Network tools
const PortScanner    = lazy(() => import('./components/tools/network/PortScanner'))
const PingTool       = lazy(() => import('./components/tools/network/PingTool'))
const DNSLookup      = lazy(() => import('./components/tools/network/DNSLookup'))
const WHOISLookup    = lazy(() => import('./components/tools/network/WHOISLookup'))
const Traceroute     = lazy(() => import('./components/tools/network/Traceroute'))
const HTTPHeaders    = lazy(() => import('./components/tools/network/HTTPHeaders'))
const IPGeolocation  = lazy(() => import('./components/tools/network/IPGeolocation'))
const IPScanner      = lazy(() => import('./components/tools/network/IPScanner'))
const SSLChecker     = lazy(() => import('./components/tools/network/SSLChecker'))
const SubnetCalc     = lazy(() => import('./components/tools/network/SubnetCalculator'))
const ReverseDNS     = lazy(() => import('./components/tools/network/ReverseDNS'))
const URLAnalyzer    = lazy(() => import('./components/tools/network/URLAnalyzer'))
// Crypto tools
const HashGenerator  = lazy(() => import('./components/tools/crypto/HashGenerator'))
const TextEncryptor  = lazy(() => import('./components/tools/crypto/TextEncryptor'))
const Base64Tool     = lazy(() => import('./components/tools/crypto/Base64Tool'))
const PasswordGen    = lazy(() => import('./components/tools/crypto/PasswordGenerator'))
const JWTDecoder     = lazy(() => import('./components/tools/crypto/JWTDecoder'))
const BcryptTool     = lazy(() => import('./components/tools/crypto/BcryptTool'))
// File tools
const FileHash       = lazy(() => import('./components/tools/files/FileHash'))
const ImageConverter = lazy(() => import('./components/tools/files/ImageConverter'))
const ImageResizer   = lazy(() => import('./components/tools/files/ImageResizer'))
const CSVJson        = lazy(() => import('./components/tools/files/CSVJson'))
const ArchiveTool    = lazy(() => import('./components/tools/files/ArchiveTool'))
const EXIFViewer     = lazy(() => import('./components/tools/files/EXIFViewer'))
const PDFMerger      = lazy(() => import('./components/tools/files/PDFMerger'))
// Generators
const QRGenerator    = lazy(() => import('./components/tools/generators/QRGenerator'))
const BarcodeGen     = lazy(() => import('./components/tools/generators/BarcodeGenerator'))
const UUIDGenerator  = lazy(() => import('./components/tools/generators/UUIDGenerator'))
const SSHKeyGen      = lazy(() => import('./components/tools/generators/SSHKeyGenerator'))
const CronBuilder    = lazy(() => import('./components/tools/generators/CronBuilder'))
const LoremIpsum     = lazy(() => import('./components/tools/generators/LoremIpsum'))
const RandomData     = lazy(() => import('./components/tools/generators/RandomData'))
// Dev tools
const JSONFormatter  = lazy(() => import('./components/tools/devtools/JSONFormatter'))
const XMLFormatter   = lazy(() => import('./components/tools/devtools/XMLFormatter'))
const YAMLConverter  = lazy(() => import('./components/tools/devtools/YAMLConverter'))
const RegexTester    = lazy(() => import('./components/tools/devtools/RegexTester'))
const URLEncoder     = lazy(() => import('./components/tools/devtools/URLEncoder'))
const HTMLEntity     = lazy(() => import('./components/tools/devtools/HTMLEntity'))
const DiffViewer     = lazy(() => import('./components/tools/devtools/DiffViewer'))
const ColorConverter = lazy(() => import('./components/tools/devtools/ColorConverter'))
const Timestamp      = lazy(() => import('./components/tools/devtools/TimestampConverter'))
const BaseConverter  = lazy(() => import('./components/tools/devtools/BaseConverter'))
// Text tools
const CaseConverter  = lazy(() => import('./components/tools/text/CaseConverter'))
const WordCounter    = lazy(() => import('./components/tools/text/WordCounter'))
const Deduplicate    = lazy(() => import('./components/tools/text/Deduplicate'))
const TextDiff       = lazy(() => import('./components/tools/text/TextDiff'))
const MarkdownPrev   = lazy(() => import('./components/tools/text/MarkdownPreviewer'))
// System tools
const HTTPTester     = lazy(() => import('./components/tools/system/HTTPTester'))
const WebhookTester  = lazy(() => import('./components/tools/system/WebhookTester'))
const DockerInfo     = lazy(() => import('./components/tools/system/DockerInfo'))
const SystemStats    = lazy(() => import('./components/tools/system/SystemStats'))

const TOOL_ROUTES: Record<string, React.ComponentType> = {
  'port-scanner':      PortScanner,
  'ping':              PingTool,
  'dns-lookup':        DNSLookup,
  'whois':             WHOISLookup,
  'traceroute':        Traceroute,
  'http-headers':      HTTPHeaders,
  'ip-geolocation':    IPGeolocation,
  'ip-scanner':        IPScanner,
  'ssl-checker':       SSLChecker,
  'subnet-calculator': SubnetCalc,
  'reverse-dns':       ReverseDNS,
  'url-analyzer':      URLAnalyzer,
  'hash-generator':    HashGenerator,
  'text-encryptor':    TextEncryptor,
  'base64':            Base64Tool,
  'password-gen':      PasswordGen,
  'jwt-decoder':       JWTDecoder,
  'bcrypt':            BcryptTool,
  'file-hash':         FileHash,
  'image-converter':   ImageConverter,
  'image-resizer':     ImageResizer,
  'csv-json':          CSVJson,
  'archive-tool':      ArchiveTool,
  'exif-viewer':       EXIFViewer,
  'pdf-merger':        PDFMerger,
  'qr-generator':      QRGenerator,
  'barcode-gen':       BarcodeGen,
  'uuid-generator':    UUIDGenerator,
  'ssh-keygen':        SSHKeyGen,
  'cron-builder':      CronBuilder,
  'lorem-ipsum':       LoremIpsum,
  'random-data':       RandomData,
  'json-formatter':    JSONFormatter,
  'xml-formatter':     XMLFormatter,
  'yaml-converter':    YAMLConverter,
  'regex-tester':      RegexTester,
  'url-encoder':       URLEncoder,
  'html-entity':       HTMLEntity,
  'diff-viewer':       DiffViewer,
  'color-converter':   ColorConverter,
  'timestamp':         Timestamp,
  'base-converter':    BaseConverter,
  'case-converter':    CaseConverter,
  'word-counter':      WordCounter,
  'deduplicate':       Deduplicate,
  'text-diff':         TextDiff,
  'markdown':          MarkdownPrev,
  'http-tester':       HTTPTester,
  'webhook-tester':    WebhookTester,
  'docker-info':       DockerInfo,
  'system-stats':      SystemStats,
}

function ToolRouter() {
  const { toolId } = useParams<{ toolId: string }>()
  const Component = toolId ? TOOL_ROUTES[toolId] : undefined
  if (!Component) {
    return (
      <div className="flex items-center justify-center h-full text-muted font-mono">
        <div className="text-center">
          <div className="text-4xl mb-4">404</div>
          <div>Tool not found: {toolId}</div>
        </div>
      </div>
    )
  }
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <div className="tool-panel h-full overflow-auto p-6">
        <Component />
      </div>
    </Suspense>
  )
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="font-mono text-green text-sm cursor-blink">Loading tool</div>
    </div>
  )
}

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false)

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(v => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <TopBar onOpenCmd={() => setCmdOpen(true)} />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<Navigate to="/tools/port-scanner" replace />} />
            <Route path="/tools/:toolId" element={<ToolRouter />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}
    </div>
  )
}
