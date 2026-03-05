import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Input, { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BcryptTool() {
  const [text, setText] = useState('')
  const [hash, setHash] = useState('')
  const [cost, setCost] = useState('10')
  const [action, setAction] = useState<'hash' | 'verify'>('hash')
  const [result, setResult] = useState<{ hash?: string; match?: boolean } | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!text) { toast.error('Enter text'); return }
    if (action === 'verify' && !hash) { toast.error('Enter hash to verify'); return }
    setLoading(true)
    const res = await api.post<{ hash?: string; match?: boolean }>('/crypto/bcrypt', { text, hash, cost: parseInt(cost), action })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setResult(res.data!)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Bcrypt" description="Hash passwords with bcrypt or verify against a hash." />
      <div className="flex gap-2">
        {(['hash', 'verify'] as const).map(a => (
          <button key={a} onClick={() => { setAction(a); setResult(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${
              action === a ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'
            }`}>
            {a === 'hash' ? 'Hash Password' : 'Verify Hash'}
          </button>
        ))}
      </div>
      <Input label="Password / Text" value={text} onChange={e => setText(e.target.value)} type="password" placeholder="Enter text..." />
      {action === 'hash' && (
        <Input label="Cost Factor (4-14)" value={cost} onChange={e => setCost(e.target.value)} type="number" min={4} max={14} hint="Higher cost = more secure but slower" />
      )}
      {action === 'verify' && (
        <TextArea label="Bcrypt Hash" value={hash} onChange={e => setHash(e.target.value)} rows={2} placeholder="$2a$10$..." />
      )}
      <Button onClick={run} loading={loading}>{action === 'hash' ? 'Hash' : 'Verify'}</Button>

      {result && (
        <div className="animate-fade-in">
          {result.hash && (
            <div className="flex items-center gap-3 p-4 bg-surface rounded-lg border border-border">
              <code className="flex-1 text-xs font-mono text-green break-all">{result.hash}</code>
              <button onClick={() => { navigator.clipboard.writeText(result.hash!); toast.success('Copied') }} className="text-muted hover:text-primary transition-colors flex-shrink-0">
                <Copy size={13} />
              </button>
            </div>
          )}
          {result.match !== undefined && (
            <div className="flex items-center gap-3 p-4 bg-surface rounded-lg border border-border">
              <Badge variant={result.match ? 'green' : 'error'}>
                {result.match ? 'Match — Password Correct' : 'No Match — Password Incorrect'}
              </Badge>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
