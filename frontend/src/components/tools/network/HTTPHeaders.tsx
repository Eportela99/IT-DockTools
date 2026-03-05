import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface HeadersResult {
  status: string
  code: number
  headers: Record<string, string[]>
  score: {
    grade: string
    score: number
    max: number
    details: Array<{ name: string; present: boolean; value: string }>
  }
}

const gradeColor: Record<string, 'green' | 'cyan' | 'warning' | 'error'> = {
  'A+': 'green', 'A': 'green', 'B': 'cyan', 'C': 'warning', 'D': 'warning', 'F': 'error',
}

export default function HTTPHeaders() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState<HeadersResult | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!url.trim()) { toast.error('Enter a URL'); return }
    setLoading(true)
    setResult(null)
    const res = await api.post<HeadersResult>('/network/http-headers', { url: url.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Request failed'); return }
    setResult(res.data!)
  }

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="HTTP Headers Inspector" description="Fetch response headers and grade security posture." />
      <Input
        label="URL"
        value={url}
        onChange={e => setUrl(e.target.value)}
        placeholder="https://example.com"
        onKeyDown={e => e.key === 'Enter' && run()}
      />
      <Button onClick={run} loading={loading}>Fetch Headers</Button>

      {result && (
        <div className="space-y-4 animate-fade-in">
          {/* Status + Grade */}
          <div className="flex items-center gap-4 p-4 bg-surface rounded-lg border border-border">
            <div>
              <div className="text-xs text-muted font-mono mb-1">Status</div>
              <div className={`text-sm font-mono font-bold ${result.code < 400 ? 'text-success' : 'text-error'}`}>
                {result.status}
              </div>
            </div>
            <div className="border-l border-border pl-4">
              <div className="text-xs text-muted font-mono mb-1">Security Grade</div>
              <div className="flex items-center gap-2">
                <span className={`text-3xl font-mono font-bold text-${gradeColor[result.score.grade] || 'muted'}`}>
                  {result.score.grade}
                </span>
                <span className="text-xs text-muted">{result.score.score}/{result.score.max} headers</span>
              </div>
            </div>
          </div>

          {/* Security headers breakdown */}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">
              SECURITY HEADERS
            </div>
            <div className="divide-y divide-border/50">
              {result.score.details.map(d => (
                <div key={d.name} className="flex items-start gap-3 px-4 py-2.5">
                  <span className={`mt-0.5 flex-shrink-0 text-xs ${d.present ? 'text-success' : 'text-error'}`}>
                    {d.present ? '✓' : '✗'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-mono text-primary">{d.name}</div>
                    {d.value && <div className="text-xs text-muted truncate mt-0.5">{d.value}</div>}
                  </div>
                  <Badge variant={d.present ? 'green' : 'error'}>{d.present ? 'Present' : 'Missing'}</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* All headers */}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">
              ALL HEADERS
            </div>
            <div className="bg-bg max-h-64 overflow-auto">
              <table className="w-full text-xs font-mono">
                <tbody>
                  {Object.entries(result.headers).map(([k, v]) => (
                    <tr key={k} className="border-b border-border/30 hover:bg-white/5">
                      <td className="px-4 py-1.5 text-cyan w-56 flex-shrink-0">{k}</td>
                      <td className="px-4 py-1.5 text-primary break-all">{v.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
