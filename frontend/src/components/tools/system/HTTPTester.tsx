import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Input, { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']

interface RequestResult {
  status: string; code: number; headers: Record<string, string[]>
  body: string; timeMs: number; bodySize: number
}

export default function HTTPTester() {
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [headers, setHeaders] = useState<[string, string][]>([['Content-Type', 'application/json']])
  const [body, setBody] = useState('')
  const [result, setResult] = useState<RequestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!url.trim()) { toast.error('Enter a URL'); return }
    setLoading(true)
    const headersObj = Object.fromEntries(headers.filter(([k]) => k.trim()))
    const res = await api.post<RequestResult>('/system/http-request', { url, method, headers: headersObj, body })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Request failed'); return }
    setResult(res.data!)
  }

  const addHeader = () => setHeaders(prev => [...prev, ['', '']])
  const removeHeader = (i: number) => setHeaders(prev => prev.filter((_, j) => j !== i))
  const updateHeader = (i: number, key: string, value: string) => {
    setHeaders(prev => prev.map((h, j) => j === i ? [key, value] : h))
  }

  const statusVariant = result
    ? result.code < 300 ? 'green' : result.code < 400 ? 'warning' : 'error'
    : 'muted'

  return (
    <div className="max-w-4xl space-y-4">
      <ToolHeader title="HTTP Request Tester" description="Send HTTP requests server-side to avoid CORS issues." />

      {/* Method + URL */}
      <div className="flex gap-2">
        <select value={method} onChange={e => setMethod(e.target.value)}
          className="bg-bg border border-border rounded px-3 py-2 font-mono text-sm text-cyan focus:outline-none focus:border-green/50 flex-shrink-0">
          {METHODS.map(m => <option key={m}>{m}</option>)}
        </select>
        <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://api.example.com/endpoint" className="flex-1" />
        <Button onClick={run} loading={loading}>Send</Button>
      </div>

      {/* Headers */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-muted uppercase tracking-wider">Headers</span>
          <button onClick={addHeader} className="text-xs font-mono text-muted hover:text-primary flex items-center gap-1 transition-colors"><Plus size={12} /> Add</button>
        </div>
        <div className="space-y-2">
          {headers.map(([k, v], i) => (
            <div key={i} className="flex gap-2">
              <Input value={k} onChange={e => updateHeader(i, e.target.value, v)} placeholder="Header name" />
              <Input value={v} onChange={e => updateHeader(i, k, e.target.value)} placeholder="Value" />
              <button onClick={() => removeHeader(i)} className="text-muted hover:text-error transition-colors flex-shrink-0 px-2"><X size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Body */}
      {['POST', 'PUT', 'PATCH'].includes(method) && (
        <TextArea label="Request Body" value={body} onChange={e => setBody(e.target.value)} rows={4} placeholder='{"key": "value"}' />
      )}

      {/* Result */}
      {result && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center gap-3 p-4 bg-surface rounded-lg border border-border">
            <Badge variant={statusVariant as 'green' | 'warning' | 'error'}>{result.status}</Badge>
            <span className="text-xs text-muted font-mono">{result.timeMs}ms</span>
            <span className="text-xs text-muted font-mono">{result.bodySize} bytes</span>
          </div>

          {/* Response headers */}
          <details className="rounded-lg border border-border overflow-hidden">
            <summary className="px-4 py-2 bg-surface text-xs font-mono text-muted cursor-pointer">Response Headers</summary>
            <div className="bg-bg max-h-32 overflow-auto divide-y divide-border/50">
              {Object.entries(result.headers).map(([k, v]) => (
                <div key={k} className="flex gap-4 px-4 py-1.5">
                  <span className="text-xs font-mono text-cyan w-56 flex-shrink-0">{k}</span>
                  <span className="text-xs font-mono text-muted">{v.join(', ')}</span>
                </div>
              ))}
            </div>
          </details>

          {/* Response body */}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">Response Body</div>
            <pre className="p-4 bg-bg text-xs font-mono text-primary overflow-auto max-h-64 whitespace-pre-wrap">{result.body}</pre>
          </div>
        </div>
      )}
    </div>
  )
}
