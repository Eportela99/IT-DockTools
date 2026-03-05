import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function LoremIpsum() {
  const [type, setType] = useState('paragraphs')
  const [count, setCount] = useState('3')
  const [html, setHtml] = useState(false)
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<{ text: string }>('/generators/lorem', { type, count: parseInt(count), html })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setOutput(res.data!.text)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Lorem Ipsum Generator" description="Generate placeholder text for designs and prototypes." />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs font-mono text-muted uppercase tracking-wider mb-1">Type</div>
          <div className="flex gap-2">
            {['words', 'sentences', 'paragraphs'].map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`px-3 py-1.5 rounded border font-mono text-xs capitalize transition-all ${type === t ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <Input label="Count" type="number" value={count} onChange={e => setCount(e.target.value)} min={1} max={50} />
      </div>
      <label className="flex items-center gap-2 cursor-pointer text-sm font-mono text-muted">
        <input type="checkbox" checked={html} onChange={e => setHtml(e.target.checked)} className="accent-green" />
        Wrap paragraphs in &lt;p&gt; tags
      </label>
      <Button onClick={run} loading={loading}>Generate</Button>
      <Terminal output={output} loading={loading} downloadFilename="lorem.txt" />
    </div>
  )
}
