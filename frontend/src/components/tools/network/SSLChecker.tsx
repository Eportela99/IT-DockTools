import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface SSLData {
  subject: string; issuer: string; validFrom: string; validTo: string
  daysUntilExpiry: number; expired: boolean; sans: string[]
  tlsVersion: string; cipherSuite: string; signatureAlgorithm: string
}

export default function SSLChecker() {
  const [host, setHost] = useState('')
  const [data, setData] = useState<SSLData | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!host.trim()) { toast.error('Enter a hostname'); return }
    setLoading(true)
    setData(null)
    const res = await api.post<SSLData>('/network/ssl', { host: host.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'SSL check failed'); return }
    setData(res.data!)
  }

  const expiryVariant = data
    ? data.expired ? 'error' : data.daysUntilExpiry < 30 ? 'warning' : 'green'
    : 'muted'

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="SSL/TLS Certificate Checker" description="Inspect certificate expiry, issuer, cipher suite and SANs." />
      <Input
        label="Hostname"
        value={host}
        onChange={e => setHost(e.target.value)}
        placeholder="example.com"
        onKeyDown={e => e.key === 'Enter' && run()}
      />
      <Button onClick={run} loading={loading}>Check SSL</Button>

      {data && (
        <div className="space-y-3 animate-fade-in">
          {/* Status banner */}
          <div className={`p-4 rounded-lg border ${data.expired ? 'border-error bg-error/10' : data.daysUntilExpiry < 30 ? 'border-warning bg-warning/10' : 'border-success bg-success/10'}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted font-mono mb-1">Certificate Status</div>
                <div className={`text-sm font-mono font-bold ${data.expired ? 'text-error' : 'text-success'}`}>
                  {data.expired ? 'EXPIRED' : `Valid · Expires in ${data.daysUntilExpiry} days`}
                </div>
              </div>
              <Badge variant={expiryVariant as 'green' | 'error' | 'warning'}>
                {data.expired ? 'Expired' : data.daysUntilExpiry < 30 ? 'Expiring Soon' : 'Valid'}
              </Badge>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-1 gap-2">
            {[
              { label: 'Subject', value: data.subject },
              { label: 'Issuer', value: data.issuer },
              { label: 'Valid From', value: data.validFrom },
              { label: 'Valid To', value: data.validTo },
              { label: 'TLS Version', value: data.tlsVersion },
              { label: 'Cipher Suite', value: data.cipherSuite },
              { label: 'Signature Alg', value: data.signatureAlgorithm },
            ].map(f => (
              <div key={f.label} className="flex items-start gap-4 px-4 py-2.5 bg-surface rounded border border-border">
                <span className="text-xs font-mono text-muted w-28 flex-shrink-0 mt-0.5">{f.label}</span>
                <span className="text-xs font-mono text-primary break-all">{f.value}</span>
              </div>
            ))}
          </div>

          {/* SANs */}
          {data.sans.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">
                SUBJECT ALTERNATIVE NAMES ({data.sans.length})
              </div>
              <div className="bg-bg p-3 flex flex-wrap gap-2">
                {data.sans.map(san => (
                  <Badge key={san} variant="cyan">{san}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
