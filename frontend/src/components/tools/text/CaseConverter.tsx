import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import { TextArea } from '../../ui/Input'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

const CASES = [
  { id: 'upper', label: 'UPPERCASE', fn: (s: string) => s.toUpperCase() },
  { id: 'lower', label: 'lowercase', fn: (s: string) => s.toLowerCase() },
  { id: 'title', label: 'Title Case', fn: (s: string) => s.replace(/\b\w/g, c => c.toUpperCase()) },
  { id: 'camel', label: 'camelCase', fn: (s: string) => {
    return s.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '').replace(/^./, c => c.toLowerCase())
  }},
  { id: 'pascal', label: 'PascalCase', fn: (s: string) => {
    return s.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '').replace(/^./, c => c.toUpperCase())
  }},
  { id: 'snake', label: 'snake_case', fn: (s: string) => s.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') },
  { id: 'kebab', label: 'kebab-case', fn: (s: string) => s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') },
  { id: 'sentence', label: 'Sentence case', fn: (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() },
]

export default function CaseConverter() {
  const [input, setInput] = useState('')

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success('Copied') }

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="Text Case Converter" description="Convert text to any case format instantly." />
      <TextArea label="Input Text" value={input} onChange={e => setInput(e.target.value)} rows={3} placeholder="Type your text here..." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CASES.map(c => {
          const output = input ? c.fn(input) : ''
          return (
            <div key={c.id} className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 bg-surface border-b border-border">
                <span className="text-xs font-mono text-muted">{c.label}</span>
                {output && <button onClick={() => copy(output)} className="text-muted hover:text-primary transition-colors"><Copy size={11} /></button>}
              </div>
              <div className="px-3 py-2 bg-bg text-xs font-mono text-green min-h-[36px]">{output}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
