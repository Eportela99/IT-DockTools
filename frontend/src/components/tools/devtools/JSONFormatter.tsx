import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function JSONFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<string | null>(null)
  const [valid, setValid] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(false)
  const [action, setAction] = useState<'format' | 'minify' | 'validate'>('format')
  const api = useApi()

  const run = async () => {
    if (!input.trim()) { toast.error('Enter JSON'); return }
    setLoading(true)
    const res = await api.post<{ result?: string; valid: boolean }>('/devtools/json-format', { json: input, action })
    setLoading(false)
    if (!res.success) { toast.error(res.error || ''); setValid(false); setOutput(res.error || null); return }
    setValid(res.data!.valid)
    setOutput(res.data!.result || (action === 'validate' ? 'Valid JSON ✓' : null))
  }

  return (
    <div className="max-w-4xl space-y-4">
      <ToolHeader title="JSON Formatter / Validator" description="Format, minify, or validate JSON." />
      <div className="flex gap-2">
        {(['format', 'minify', 'validate'] as const).map(a => (
          <button key={a} onClick={() => setAction(a)}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${action === a ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {a}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextArea label="Input JSON" value={input} onChange={e => setInput(e.target.value)} rows={12} placeholder='{"key": "value"}' />
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-muted uppercase tracking-wider">Output</span>
            <div className="flex items-center gap-2">
              {valid !== null && <Badge variant={valid ? 'green' : 'error'}>{valid ? 'Valid' : 'Invalid'}</Badge>}
              {output && <button onClick={() => { navigator.clipboard.writeText(output); toast.success('Copied') }} className="text-muted hover:text-primary transition-colors"><Copy size={12} /></button>}
            </div>
          </div>
          <pre className="flex-1 bg-bg border border-border rounded p-3 text-xs font-mono text-primary overflow-auto min-h-[300px] whitespace-pre-wrap">
            {output || <span className="text-muted">Output appears here...</span>}
          </pre>
        </div>
      </div>
      <Button onClick={run} loading={loading}>Run</Button>
    </div>
  )
}
