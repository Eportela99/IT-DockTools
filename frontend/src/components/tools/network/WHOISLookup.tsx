import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function WHOISLookup() {
  const [domain, setDomain] = useState('')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!domain.trim()) { toast.error('Enter a domain'); return }
    setLoading(true)
    setOutput(null)
    const res = await api.post('/network/whois', { domain: domain.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'WHOIS failed'); setOutput('Error: ' + res.error); return }
    const data = res.data as { raw?: string; parsed?: Record<string, unknown> }
    setOutput(data?.parsed ? JSON.stringify(data.parsed, null, 2) + '\n\n--- RAW ---\n' + data.raw : data?.raw || '')
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="WHOIS Lookup" description="Domain registration and ownership details." />
      <Input
        label="Domain"
        value={domain}
        onChange={e => setDomain(e.target.value)}
        placeholder="example.com"
        onKeyDown={e => e.key === 'Enter' && run()}
      />
      <Button onClick={run} loading={loading}>WHOIS Lookup</Button>
      <Terminal output={output} loading={loading} minHeight="min-h-[300px]" />
    </div>
  )
}
