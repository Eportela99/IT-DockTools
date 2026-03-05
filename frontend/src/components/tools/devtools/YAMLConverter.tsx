import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function YAMLConverter() {
  const [input, setInput] = useState('')
  const [direction, setDirection] = useState<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!input.trim()) { toast.error('Enter input'); return }
    setLoading(true)
    const res = await api.post<{ result: string }>('/devtools/yaml-json', { input, direction })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Conversion failed'); setOutput('Error: ' + res.error); return }
    setOutput(res.data!.result)
  }

  const ext = direction === 'yaml-to-json' ? 'output.json' : 'output.yaml'

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="YAML ↔ JSON Converter" description="Convert between YAML and JSON bidirectionally." />
      <div className="flex gap-2">
        {([['yaml-to-json', 'YAML → JSON'], ['json-to-yaml', 'JSON → YAML']] as const).map(([d, label]) => (
          <button key={d} onClick={() => { setDirection(d); setOutput(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs transition-all ${direction === d ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {label}
          </button>
        ))}
      </div>
      <TextArea label={direction === 'yaml-to-json' ? 'YAML Input' : 'JSON Input'} value={input} onChange={e => setInput(e.target.value)} rows={8}
        placeholder={direction === 'yaml-to-json' ? 'key: value\nlist:\n  - item1' : '{"key": "value"}'} />
      <Button onClick={run} loading={loading}>Convert</Button>
      <Terminal output={output} loading={loading} downloadFilename={ext} />
    </div>
  )
}
