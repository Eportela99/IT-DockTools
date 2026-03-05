import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import { TextArea } from '../../ui/Input'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function HTMLEntity() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')

  const encode = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

  const decode = (s: string) => {
    const txt = document.createElement('textarea')
    txt.innerHTML = s
    return txt.value
  }

  const output = input ? (mode === 'encode' ? encode(input) : decode(input)) : ''
  const copy = () => { navigator.clipboard.writeText(output); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="HTML Entity Encoder / Decoder" description="Convert between HTML entities and plain text." />
      <div className="flex gap-2">
        {(['encode', 'decode'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${mode === m ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {m}
          </button>
        ))}
      </div>
      <TextArea label="Input" value={input} onChange={e => setInput(e.target.value)} rows={5}
        placeholder={mode === 'encode' ? '<div class="hello">' : '&lt;div class=&quot;hello&quot;&gt;'} />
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
