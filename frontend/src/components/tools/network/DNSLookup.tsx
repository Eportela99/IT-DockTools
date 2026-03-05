import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

const RECORD_TYPES = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME', 'PTR']

export default function DNSLookup() {
  const [domain, setDomain] = useState('')
  const [type, setType] = useState('A')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!domain.trim()) { toast.error('Enter a domain'); return }
    setLoading(true)
    setOutput(null)
    const res = await api.post<{ records: unknown[]; domain: string; type: string }>('/network/dns', { domain: domain.trim(), type })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Lookup failed'); setOutput('Error: ' + res.error); return }
    setOutput(JSON.stringify(res.data, null, 2))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="DNS Lookup" description="Query DNS records for any domain." />

      <Input
        label="Domain"
        value={domain}
        onChange={e => setDomain(e.target.value)}
        placeholder="example.com"
        onKeyDown={e => e.key === 'Enter' && run()}
      />

      <div className="flex flex-wrap gap-2">
        {RECORD_TYPES.map(t => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`px-3 py-1 rounded border font-mono text-xs transition-all ${
              type === t
                ? 'border-cyan bg-cyan/10 text-cyan'
                : 'border-border text-muted hover:border-muted hover:text-primary'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <Button onClick={run} loading={loading}>Lookup</Button>
      <Terminal output={output} loading={loading} />
    </div>
  )
}
