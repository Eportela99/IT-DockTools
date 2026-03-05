import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function UUIDGenerator() {
  const [version, setVersion] = useState(4)
  const [count, setCount] = useState('10')
  const [uuids, setUuids] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<{ uuids: string[] }>('/generators/uuid', { version, count: parseInt(count) })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setUuids(res.data!.uuids)
  }

  const copyAll = () => { navigator.clipboard.writeText(uuids.join('\n')); toast.success('All copied') }
  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="UUID Generator" description="Generate v1, v4, and v7 UUIDs in bulk." />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs font-mono text-muted uppercase tracking-wider mb-1">Version</div>
          <div className="flex gap-2">
            {[1, 4, 7].map(v => (
              <button key={v} onClick={() => setVersion(v)}
                className={`px-4 py-2 rounded border font-mono text-xs transition-all ${version === v ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
                v{v}
              </button>
            ))}
          </div>
        </div>
        <Input label="Count (max 100)" type="number" value={count} onChange={e => setCount(e.target.value)} min={1} max={100} />
      </div>
      <div className="flex gap-2">
        <Button onClick={run} loading={loading}>Generate</Button>
        {uuids.length > 0 && <Button onClick={copyAll} variant="secondary"><Copy size={14} /> Copy All</Button>}
      </div>
      {uuids.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">{uuids.length} UUIDs (v{version})</div>
          <div className="bg-bg max-h-80 overflow-auto divide-y divide-border/50">
            {uuids.map((u, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-2">
                <code className="flex-1 text-xs font-mono text-green">{u}</code>
                <button onClick={() => copy(u)} className="text-muted hover:text-primary transition-colors flex-shrink-0"><Copy size={12} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
