import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

interface CronResult { expression: string; human: string; nextRuns: string[] }

const PRESETS = [
  { label: 'Every minute', expr: '* * * * *' },
  { label: 'Every hour', expr: '0 * * * *' },
  { label: 'Daily midnight', expr: '0 0 * * *' },
  { label: 'Weekly Sunday', expr: '0 0 * * 0' },
  { label: 'Monthly 1st', expr: '0 0 1 * *' },
  { label: 'Every 5 min', expr: '*/5 * * * *' },
]

export default function CronBuilder() {
  const [expression, setExpression] = useState('0 * * * *')
  const [result, setResult] = useState<CronResult | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!expression.trim()) { toast.error('Enter an expression'); return }
    setLoading(true)
    const res = await api.post<CronResult>('/generators/cron', { expression: expression.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Invalid expression'); return }
    setResult(res.data!)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Cron Expression Builder" description="Parse cron expressions and see next run times." />

      <div className="flex flex-wrap gap-2">
        {PRESETS.map(p => (
          <button key={p.expr} onClick={() => setExpression(p.expr)}
            className="px-3 py-1 rounded border border-border text-xs font-mono text-muted hover:border-cyan hover:text-cyan transition-all">
            {p.label}
          </button>
        ))}
      </div>

      <Input label="Cron Expression (5 fields)" value={expression} onChange={e => setExpression(e.target.value)}
        placeholder="* * * * *" hint="min hour dom month dow" onKeyDown={e => e.key === 'Enter' && run()} />

      <div className="grid grid-cols-5 gap-1 text-center text-xs font-mono text-muted">
        {['MIN', 'HOUR', 'DOM', 'MON', 'DOW'].map(f => (
          <div key={f} className="bg-surface border border-border rounded px-2 py-1">{f}</div>
        ))}
      </div>

      <Button onClick={run} loading={loading}>Parse Expression</Button>

      {result && (
        <div className="space-y-3 animate-fade-in">
          <div className="p-4 bg-surface rounded-lg border border-green/30">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted font-mono mb-1">Human readable</div>
                <div className="text-sm font-mono text-green">{result.human}</div>
              </div>
              <button onClick={() => { navigator.clipboard.writeText(result.expression); toast.success('Copied') }} className="text-muted hover:text-primary transition-colors">
                <Copy size={14} />
              </button>
            </div>
          </div>
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">NEXT 5 RUN TIMES</div>
            <div className="divide-y divide-border/50">
              {result.nextRuns.map((t, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="text-xs text-muted font-mono w-4">{i + 1}</span>
                  <span className="text-xs font-mono text-cyan">{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
