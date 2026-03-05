import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface URLData {
  scheme: string; host: string; hostname: string; port: string
  path: string; query: string; fragment: string; params: Record<string, string[]>
  user: string; full: string
}

export default function URLAnalyzer() {
  const [url, setUrl] = useState('')
  const [data, setData] = useState<URLData | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!url.trim()) { toast.error('Enter a URL'); return }
    setLoading(true)
    const res = await api.post<URLData>('/network/url-analyzer', { url: url.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Parse failed'); return }
    setData(res.data!)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="URL Analyzer" description="Parse and break down URL components." />
      <Input label="URL" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://user:pass@example.com:8080/path?key=val#frag" onKeyDown={e => e.key === 'Enter' && run()} />
      <Button onClick={run} loading={loading}>Analyze</Button>

      {data && (
        <div className="grid gap-2 animate-fade-in">
          {[
            { label: 'Scheme', value: data.scheme },
            { label: 'Hostname', value: data.hostname },
            { label: 'Port', value: data.port || '(default)' },
            { label: 'Path', value: data.path || '/' },
            { label: 'Query', value: data.query || '(none)' },
            { label: 'Fragment', value: data.fragment || '(none)' },
            { label: 'User Info', value: data.user || '(none)' },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-4 px-4 py-2.5 bg-surface rounded border border-border">
              <span className="text-xs font-mono text-muted w-24 flex-shrink-0">{f.label}</span>
              <span className="text-xs font-mono text-cyan break-all">{f.value}</span>
            </div>
          ))}
          {Object.keys(data.params).length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="px-4 py-2 bg-surface text-xs font-mono text-muted">QUERY PARAMS</div>
              <div className="divide-y divide-border/50">
                {Object.entries(data.params).map(([k, v]) => (
                  <div key={k} className="flex gap-4 px-4 py-2">
                    <span className="text-xs font-mono text-purple w-40 flex-shrink-0">{k}</span>
                    <span className="text-xs font-mono text-primary">{v.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
