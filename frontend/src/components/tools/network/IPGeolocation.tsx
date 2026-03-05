import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function IPGeolocation() {
  const [ip, setIp] = useState('')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<Record<string, unknown> | null>(null)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    setOutput(null)
    setData(null)
    const res = await api.post<Record<string, unknown>>('/network/geoip', { ip: ip.trim() || '' })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Lookup failed'); return }
    setData(res.data!)
    setOutput(JSON.stringify(res.data, null, 2))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="IP Geolocation" description="Country, city, ISP, and coordinates for any IP." />
      <Input
        label="IP Address (leave empty to check your own)"
        value={ip}
        onChange={e => setIp(e.target.value)}
        placeholder="8.8.8.8"
        onKeyDown={e => e.key === 'Enter' && run()}
      />
      <Button onClick={run} loading={loading}>Lookup</Button>

      {data && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'IP', value: String(data.query || '') },
            { label: 'Country', value: String(data.country || '') + ' (' + String(data.countryCode || '') + ')' },
            { label: 'City', value: String(data.city || '') + ', ' + String(data.regionName || '') },
            { label: 'ISP', value: String(data.isp || '') },
            { label: 'Timezone', value: String(data.timezone || '') },
            { label: 'Coordinates', value: `${data.lat}, ${data.lon}` },
          ].map(f => (
            <div key={f.label} className="bg-surface rounded border border-border p-3">
              <div className="text-xs text-muted font-mono mb-1">{f.label}</div>
              <div className="text-sm font-mono text-primary">{f.value}</div>
            </div>
          ))}
        </div>
      )}

      <Terminal output={output} loading={loading} />
    </div>
  )
}
