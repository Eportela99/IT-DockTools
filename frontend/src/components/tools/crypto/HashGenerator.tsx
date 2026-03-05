import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

const ALGORITHMS = ['all', 'md5', 'sha1', 'sha256', 'sha512', 'sha3-256']

export default function HashGenerator() {
  const [text, setText] = useState('')
  const [algo, setAlgo] = useState('all')
  const [results, setResults] = useState<Record<string, string> | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!text) { toast.error('Enter text to hash'); return }
    setLoading(true)
    const res = await api.post<Record<string, string>>('/crypto/hash', { text, algorithm: algo })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Hash failed'); return }
    setResults(res.data!)
  }

  const copy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Hash copied')
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Hash Generator" description="Compute MD5, SHA1, SHA256, SHA512, SHA3-256 hashes." />
      <TextArea label="Input Text" value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Enter text to hash..." />

      <div className="flex flex-wrap gap-2">
        {ALGORITHMS.map(a => (
          <button key={a} onClick={() => setAlgo(a)}
            className={`px-3 py-1 rounded border font-mono text-xs transition-all ${
              algo === a ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'
            }`}>
            {a === 'all' ? 'All Algorithms' : a.toUpperCase()}
          </button>
        ))}
      </div>

      <Button onClick={run} loading={loading}>Compute Hash</Button>

      {results && (
        <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">HASHES</div>
          <div className="divide-y divide-border/50">
            {Object.entries(results).map(([alg, hash]) => (
              <div key={alg} className="flex items-center gap-3 px-4 py-3">
                <span className="text-xs font-mono text-muted w-20 flex-shrink-0">{alg.toUpperCase()}</span>
                <span className="flex-1 text-xs font-mono text-green break-all">{hash}</span>
                <button onClick={() => copy(hash)} className="text-muted hover:text-primary transition-colors flex-shrink-0">
                  <Copy size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
