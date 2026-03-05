import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function ReverseDNS() {
  const [ip, setIp] = useState('')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!ip.trim()) { toast.error('Enter an IP'); return }
    setLoading(true)
    const res = await api.post('/network/reverse-dns', { ip: ip.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Lookup failed'); setOutput('Error: ' + res.error); return }
    setOutput(JSON.stringify(res.data, null, 2))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Reverse DNS Lookup" description="Resolve an IP address to its hostname(s)." />
      <Input label="IP Address" value={ip} onChange={e => setIp(e.target.value)} placeholder="8.8.8.8" onKeyDown={e => e.key === 'Enter' && run()} />
      <Button onClick={run} loading={loading}>Lookup</Button>
      <Terminal output={output} loading={loading} />
    </div>
  )
}
