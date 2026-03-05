import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function CSVJson() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<'csv-to-json' | 'json-to-csv'>('csv-to-json')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!input.trim()) { toast.error('Enter input'); return }
    setLoading(true)
    const path = mode === 'csv-to-json' ? '/files/csv-to-json' : '/files/json-to-csv'
    const body = mode === 'csv-to-json' ? { csv: input } : { json: input }
    const res = await api.post<Record<string, unknown>>(path, body)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Conversion failed'); setOutput('Error: ' + res.error); return }
    const d = res.data as Record<string, string>
    setOutput(d.json || d.csv || JSON.stringify(res.data, null, 2))
  }

  const ext = mode === 'csv-to-json' ? 'output.json' : 'output.csv'
  const inputLabel = mode === 'csv-to-json' ? 'CSV Input' : 'JSON Input (array of objects)'
  const placeholder = mode === 'csv-to-json'
    ? 'name,age,email\nAlice,30,alice@example.com'
    : '[{"name":"Alice","age":"30"}]'

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="CSV ↔ JSON Converter" description="Convert between CSV and JSON formats." />
      <div className="flex gap-2">
        {(['csv-to-json', 'json-to-csv'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setOutput(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs transition-all ${mode === m ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {m === 'csv-to-json' ? 'CSV → JSON' : 'JSON → CSV'}
          </button>
        ))}
      </div>
      <TextArea label={inputLabel} value={input} onChange={e => setInput(e.target.value)} rows={6} placeholder={placeholder} />
      <Button onClick={run} loading={loading}>Convert</Button>
      <Terminal output={output} loading={loading} downloadFilename={ext} />
    </div>
  )
}
