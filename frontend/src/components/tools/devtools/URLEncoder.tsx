import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import { TextArea } from '../../ui/Input'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

// Pure frontend - no backend needed
export default function URLEncoder() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')

  const output = (() => {
    if (!input) return ''
    try {
      return mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input)
    } catch {
      return 'Invalid input for decoding'
    }
  })()

  const copy = () => { navigator.clipboard.writeText(output); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="URL Encoder / Decoder" description="Encode or decode URL percent-encoding." />
      <div className="flex gap-2">
        {(['encode', 'decode'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${mode === m ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {m}
          </button>
        ))}
      </div>
      <TextArea label="Input" value={input} onChange={e => setInput(e.target.value)} rows={4} placeholder={mode === 'encode' ? 'hello world & more!' : 'hello%20world%20%26%20more!'} />
      {output && (
        <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-border">
            <span className="text-xs font-mono text-muted">OUTPUT</span>
            <button onClick={copy} className="text-muted hover:text-primary transition-colors"><Copy size={12} /></button>
          </div>
          <pre className="p-4 bg-bg text-xs font-mono text-green whitespace-pre-wrap break-all">{output}</pre>
        </div>
      )}
    </div>
  )
}
