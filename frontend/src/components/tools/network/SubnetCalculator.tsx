import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface SubnetData {
  ip: string; network: string; broadcast: string; mask: string
  cidrNotation: string; firstUsable: string; lastUsable: string
  totalHosts: number; usableHosts: number; ipClass: string; isPrivate: boolean
}

export default function SubnetCalculator() {
  const [cidr, setCidr] = useState('192.168.1.100/24')
  const [data, setData] = useState<SubnetData | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!cidr.trim()) { toast.error('Enter CIDR'); return }
    setLoading(true)
    const res = await api.post<SubnetData>('/network/subnet', { cidr: cidr.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Invalid CIDR'); return }
    setData(res.data!)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Subnet Calculator" description="Compute network details from a CIDR notation input." />
      <Input
        label="CIDR (e.g. 192.168.1.0/24)"
        value={cidr}
        onChange={e => setCidr(e.target.value)}
        placeholder="10.0.0.0/8"
        onKeyDown={e => e.key === 'Enter' && run()}
      />
      <Button onClick={run} loading={loading}>Calculate</Button>

      {data && (
        <div className="grid grid-cols-1 gap-2 animate-fade-in">
          {[
            { label: 'Input IP', value: data.ip },
            { label: 'Network Address', value: data.network },
            { label: 'Broadcast', value: data.broadcast },
            { label: 'Subnet Mask', value: data.mask },
            { label: 'CIDR Notation', value: data.cidrNotation },
            { label: 'First Usable', value: data.firstUsable },
            { label: 'Last Usable', value: data.lastUsable },
            { label: 'Total Hosts', value: data.totalHosts.toLocaleString() },
            { label: 'Usable Hosts', value: data.usableHosts.toLocaleString() },
            { label: 'IP Class', value: data.ipClass },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-4 px-4 py-2.5 bg-surface rounded border border-border">
              <span className="text-xs font-mono text-muted w-32 flex-shrink-0">{f.label}</span>
              <span className="text-xs font-mono text-cyan">{f.value}</span>
            </div>
          ))}
          <div className="flex gap-2 mt-2">
            <Badge variant={data.isPrivate ? 'green' : 'warning'}>
              {data.isPrivate ? 'Private Range' : 'Public Range'}
            </Badge>
            <Badge variant="cyan">Class {data.ipClass}</Badge>
          </div>
        </div>
      )}
    </div>
  )
}
