import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface JWTData {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  signature: string
  expired: boolean
  expiresAt?: string
  issuedAt?: string
}

export default function JWTDecoder() {
  const [token, setToken] = useState('')
  const [data, setData] = useState<JWTData | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!token.trim()) { toast.error('Enter a JWT token'); return }
    setLoading(true)
    const res = await api.post<JWTData>('/crypto/jwt', { token: token.trim() })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Decode failed'); return }
    setData(res.data!)
  }

  const JsonBlock = ({ title, data }: { title: string; data: Record<string, unknown> }) => (
    <div className="rounded-lg border border-border overflow-hidden">
      <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">{title}</div>
      <pre className="p-4 bg-bg text-xs font-mono text-primary overflow-auto">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  )

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="JWT Decoder" description="Decode JWT header and payload. Signature is NOT verified." />
      <TextArea label="JWT Token" value={token} onChange={e => setToken(e.target.value)} rows={3} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." />
      <Button onClick={run} loading={loading}>Decode JWT</Button>

      {data && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex gap-2">
            <Badge variant={data.expired ? 'error' : 'green'}>{data.expired ? 'Expired' : 'Not Expired'}</Badge>
            {data.expiresAt && <Badge variant="muted">Expires: {data.expiresAt}</Badge>}
            {data.issuedAt && <Badge variant="muted">Issued: {data.issuedAt}</Badge>}
          </div>
          <JsonBlock title="HEADER" data={data.header} />
          <JsonBlock title="PAYLOAD" data={data.payload} />
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">SIGNATURE</div>
            <div className="p-4 bg-bg text-xs font-mono text-muted break-all">{data.signature}</div>
          </div>
        </div>
      )}
    </div>
  )
}
