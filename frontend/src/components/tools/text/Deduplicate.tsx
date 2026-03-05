import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import { TextArea } from '../../ui/Input'
import Button from '../../ui/Button'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Deduplicate() {
  const [input, setInput] = useState('')
  const [sort, setSort] = useState(false)
  const [caseSensitive, setCaseSensitive] = useState(true)
  const [output, setOutput] = useState('')

  const run = () => {
    const lines = input.split('\n')
    const seen = new Set<string>()
    const deduped = lines.filter(line => {
      const key = caseSensitive ? line : line.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    const result = sort ? [...deduped].sort() : deduped
    setOutput(result.join('\n'))
  }

  const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <label className="flex items-center gap-2 cursor-pointer text-sm font-mono text-muted">
      <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} className="accent-green" />
      {label}
    </label>
  )

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="Duplicate Line Remover" description="Remove duplicate lines from text." />
      <div className="grid grid-cols-2 gap-4">
        <TextArea label="Input" value={input} onChange={e => setInput(e.target.value)} rows={10} placeholder="line one&#10;line two&#10;line one&#10;line three" />
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-muted uppercase tracking-wider">Output</span>
            {output && <button onClick={() => { navigator.clipboard.writeText(output); toast.success('Copied') }} className="text-muted hover:text-primary transition-colors"><Copy size={12} /></button>}
          </div>
          <textarea readOnly value={output} rows={10}
            className="flex-1 bg-bg border border-border rounded px-3 py-2 font-mono text-sm text-primary resize-none focus:outline-none" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Toggle label="Sort alphabetically" value={sort} onChange={setSort} />
        <Toggle label="Case sensitive" value={caseSensitive} onChange={setCaseSensitive} />
        <Button onClick={run}>Remove Duplicates</Button>
      </div>
    </div>
  )
}
