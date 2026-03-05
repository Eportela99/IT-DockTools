import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function TimestampConverter() {
  const [value, setValue] = useState(String(Math.floor(Date.now() / 1000)))
  const [direction, setDirection] = useState<'to-human' | 'to-unix'>('to-human')
  const [timezone, setTimezone] = useState('UTC')
  const [result, setResult] = useState<Record<string, string> | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!value.trim()) { toast.error('Enter a value'); return }
    setLoading(true)
    const res = await api.post<Record<string, string>>('/devtools/timestamp', { value, direction, timezone })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setResult(res.data!)
  }

  const now = () => {
    setValue(String(Math.floor(Date.now() / 1000)))
    setDirection('to-human')
  }

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Unix Timestamp Converter" description="Convert Unix timestamps to human dates and back." />
      <div className="flex gap-2">
        {([['to-human', 'Unix → Date'], ['to-unix', 'Date → Unix']] as const).map(([d, l]) => (
          <button key={d} onClick={() => { setDirection(d); setResult(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs transition-all ${direction === d ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label={direction === 'to-human' ? 'Unix Timestamp' : 'Date String'}
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={direction === 'to-human' ? '1709606400' : '2024-03-05 00:00:00'}
          onKeyDown={e => e.key === 'Enter' && run()}
        />
        <Input label="Timezone" value={timezone} onChange={e => setTimezone(e.target.value)} placeholder="UTC" />
      </div>
      <div className="flex gap-2">
        <Button onClick={run} loading={loading}>Convert</Button>
        <Button onClick={now} variant="secondary" size="sm">Now</Button>
      </div>

      {result && (
        <div className="space-y-2 animate-fade-in">
          {Object.entries(result).map(([k, v]) => (
            <div key={k} className="flex items-center gap-3 px-4 py-2.5 bg-surface rounded border border-border">
              <span className="text-xs font-mono text-muted w-28 capitalize">{k}</span>
              <code className="flex-1 text-xs font-mono text-cyan">{v}</code>
              <button onClick={() => copy(v)} className="text-muted hover:text-primary transition-colors"><Copy size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
