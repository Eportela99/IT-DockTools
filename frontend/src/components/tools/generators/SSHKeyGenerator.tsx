import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { useApi } from '../../../hooks/useApi'
import { Copy, Download } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SSHKeyGenerator() {
  const [keyType, setKeyType] = useState('rsa2048')
  const [result, setResult] = useState<{ privateKey: string; publicKey: string; type: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<{ privateKey: string; publicKey: string; type: string }>('/crypto/ssh-keys', { type: keyType })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Generation failed'); return }
    setResult(res.data!)
  }

  const copy = (v: string, label: string) => { navigator.clipboard.writeText(v); toast.success(`${label} copied`) }
  const downloadKey = (content: string, filename: string) => {
    const a = document.createElement('a')
    a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(content)
    a.download = filename; a.click()
  }

  const KEY_TYPES = [
    { id: 'rsa2048', label: 'RSA 2048' },
    { id: 'rsa4096', label: 'RSA 4096' },
    { id: 'ed25519', label: 'ED25519' },
  ]

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="SSH Key Pair Generator" description="Generate RSA or ED25519 SSH key pairs." />
      <div className="flex gap-2">
        {KEY_TYPES.map(t => (
          <button key={t.id} onClick={() => setKeyType(t.id)}
            className={`px-4 py-1.5 rounded border font-mono text-xs transition-all ${keyType === t.id ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <Button onClick={run} loading={loading}>Generate Key Pair</Button>

      {result && (
        <div className="space-y-3 animate-fade-in">
          {[
            { label: 'PUBLIC KEY', value: result.publicKey, filename: 'id_rsa.pub', warn: false },
            { label: 'PRIVATE KEY', value: result.privateKey, filename: 'id_rsa', warn: true },
          ].map(k => (
            <div key={k.label} className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-border">
                <span className="text-xs font-mono text-muted">{k.label}</span>
                {k.warn && <span className="text-xs text-error font-mono">Keep secret!</span>}
                <div className="flex gap-1">
                  <button onClick={() => copy(k.value, k.label)} className="text-muted hover:text-primary transition-colors p-1"><Copy size={12} /></button>
                  <button onClick={() => downloadKey(k.value, k.filename)} className="text-muted hover:text-primary transition-colors p-1"><Download size={12} /></button>
                </div>
              </div>
              <pre className="p-3 bg-bg text-xs font-mono text-green overflow-auto max-h-32">{k.value}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
