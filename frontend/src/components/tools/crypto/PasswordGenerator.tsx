import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

interface PwResult {
  passwords: string[]
  strength: { score: number; label: string }
}

const strengthColor: Record<string, string> = {
  'Very Strong': 'text-success',
  'Strong': 'text-green',
  'Medium': 'text-warning',
  'Weak': 'text-error',
}

export default function PasswordGenerator() {
  const [length, setLength] = useState('16')
  const [count, setCount] = useState('5')
  const [uppercase, setUppercase] = useState(true)
  const [lowercase, setLowercase] = useState(true)
  const [numbers, setNumbers] = useState(true)
  const [symbols, setSymbols] = useState(false)
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false)
  const [result, setResult] = useState<PwResult | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<PwResult>('/crypto/password', {
      length: parseInt(length), count: parseInt(count),
      uppercase, lowercase, numbers, symbols, excludeAmbiguous,
    })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setResult(res.data!)
  }

  const copy = (pw: string) => { navigator.clipboard.writeText(pw); toast.success('Copied') }
  const copyAll = () => {
    if (!result) return
    navigator.clipboard.writeText(result.passwords.join('\n'))
    toast.success('All passwords copied')
  }

  const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`px-3 py-1.5 rounded border font-mono text-xs transition-all ${
        value ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted'
      }`}
    >
      {value ? '✓' : '○'} {label}
    </button>
  )

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Password Generator" description="Cryptographically secure random passwords." />

      <div className="grid grid-cols-2 gap-3">
        <Input label="Length" type="number" value={length} onChange={e => setLength(e.target.value)} min={4} max={256} />
        <Input label="Count" type="number" value={count} onChange={e => setCount(e.target.value)} min={1} max={50} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Toggle label="Uppercase" value={uppercase} onChange={setUppercase} />
        <Toggle label="Lowercase" value={lowercase} onChange={setLowercase} />
        <Toggle label="Numbers" value={numbers} onChange={setNumbers} />
        <Toggle label="Symbols" value={symbols} onChange={setSymbols} />
        <Toggle label="Excl. Ambiguous" value={excludeAmbiguous} onChange={setExcludeAmbiguous} />
      </div>

      <Button onClick={run} loading={loading}>Generate</Button>

      {result && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted font-mono">Strength:</span>
              <span className={`text-xs font-mono font-bold ${strengthColor[result.strength.label] || 'text-muted'}`}>
                {result.strength.label}
              </span>
            </div>
            <button onClick={copyAll} className="text-xs font-mono text-muted hover:text-primary flex items-center gap-1 transition-colors">
              <Copy size={11} /> Copy All
            </button>
          </div>
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="divide-y divide-border/50">
              {result.passwords.map((pw, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-2.5">
                  <code className="text-sm font-mono text-green">{pw}</code>
                  <button onClick={() => copy(pw)} className="text-muted hover:text-primary transition-colors ml-3 flex-shrink-0">
                    <Copy size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
