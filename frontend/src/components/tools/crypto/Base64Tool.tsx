import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function Base64Tool() {
  const [text, setText] = useState('')
  const [action, setAction] = useState<'encode' | 'decode'>('encode')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!text) { toast.error('Enter text'); return }
    setLoading(true)
    const res = await api.post<Record<string, string>>('/crypto/base64', { text, action })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); setOutput('Error: ' + res.error); return }
    const d = res.data!
    setOutput(d.result || JSON.stringify(d, null, 2))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Base64 Encoder / Decoder" description="Encode or decode Base64 strings." />
      <div className="flex gap-2">
        {(['encode', 'decode'] as const).map(a => (
          <button key={a} onClick={() => { setAction(a); setOutput(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${
              action === a ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'
            }`}>
            {a}
          </button>
        ))}
      </div>
      <TextArea label="Input" value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Enter text or base64..." />
      <Button onClick={run} loading={loading}>{action === 'encode' ? 'Encode' : 'Decode'}</Button>
      <Terminal output={output} loading={loading} downloadFilename="base64-result.txt" />
    </div>
  )
}
