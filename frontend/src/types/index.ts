export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface WSMessage<T = unknown> {
  type: 'result' | 'error' | 'progress' | 'done' | 'ready'
  data?: T
  message?: string
  progress?: number
}

export interface Tool {
  id: string
  name: string
  description: string
  category: ToolCategory
  tags?: string[]
}

export type ToolCategory =
  | 'network'
  | 'crypto'
  | 'files'
  | 'generators'
  | 'devtools'
  | 'text'
  | 'system'

export interface PortScanResult {
  port: number
  open: boolean
  service: string
}

export interface PingResult {
  seq: number
  ms: number
  status: 'ok' | 'timeout'
  output?: string
}

export interface DnsRecord {
  records: string[]
  domain: string
  type: string
}

export interface SSLCert {
  subject: string
  issuer: string
  validFrom: string
  validTo: string
  daysUntilExpiry: number
  expired: boolean
  sans: string[]
  tlsVersion: string
  cipherSuite: string
}

export interface SystemStats {
  cpu: { percent: string; model: string; cores: number }
  memory: { total: number; used: number; free: number; percent: string; totalHuman: string; usedHuman: string }
  disk: { total: number; used: number; free: number; percent: string; totalHuman: string; usedHuman: string }
}
