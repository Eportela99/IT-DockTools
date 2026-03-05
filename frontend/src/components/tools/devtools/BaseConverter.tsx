import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BaseConverter() {
  const [value, setValue] = useState('255')
  const [from, setFrom] = useState(10)
  const [result, setResult] = useState<Record<string, string> | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!value.trim()) { toast.error('Enter a value'); return }
    setLoading(true)
    const res = await api.post<Record<string, string>>('/devtools/base-convert', { value, from })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Invalid number'); return }
    setResult(res.data!)
  }

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Number Base Converter" description="Convert numbers between decimal, binary, hex, and octal." />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Value" value={value} onChange={e => setValue(e.target.value)} placeholder="255" onKeyDown={e => e.key === 'Enter' && run()} />
        <div>
          <div className="text-xs font-mono text-muted uppercase tracking-wider mb-1">From Base</div>
          <div className="flex gap-2">
            {[2, 8, 10, 16].map(b => (
              <button key={b} onClick={() => setFrom(b)}
                className={`px-3 py-2 rounded border font-mono text-xs transition-all ${from === b ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Button onClick={run} loading={loading}>Convert</Button>

      {result && (
        <div className="grid gap-2 animate-fade-in">
          {[
            { label: 'Decimal (base 10)', key: 'decimal' },
            { label: 'Binary (base 2)', key: 'binary' },
            { label: 'Octal (base 8)', key: 'octal' },
            { label: 'Hex (base 16)', key: 'hex' },
          ].map(f => (
            <div key={f.key} className="flex items-center gap-3 px-4 py-2.5 bg-surface rounded border border-border">
              <span className="text-xs font-mono text-muted w-36">{f.label}</span>
              <code className="flex-1 text-xs font-mono text-green">{result[f.key]}</code>
              <button onClick={() => copy(result[f.key])} className="text-muted hover:text-primary transition-colors"><Copy size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
