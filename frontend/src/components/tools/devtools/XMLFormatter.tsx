import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function XMLFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!input.trim()) { toast.error('Enter XML'); return }
    setLoading(true)
    const res = await api.post<{ result: string }>('/devtools/xml-format', { xml: input })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Invalid XML'); setOutput('Error: ' + res.error); return }
    setOutput(res.data!.result)
  }

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="XML Formatter" description="Pretty-print and validate XML documents." />
      <TextArea label="Input XML" value={input} onChange={e => setInput(e.target.value)} rows={8} placeholder="<root><child>value</child></root>" />
      <Button onClick={run} loading={loading}>Format XML</Button>
      <Terminal output={output} loading={loading} downloadFilename="formatted.xml" />
    </div>
  )
}
