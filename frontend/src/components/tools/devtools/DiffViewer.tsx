import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface DiffPart { type: 'equal' | 'insert' | 'delete'; text: string }

export default function DiffViewer() {
  const [text1, setText1] = useState('')
  const [text2, setText2] = useState('')
  const [diffs, setDiffs] = useState<DiffPart[] | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<{ diffs: DiffPart[] }>('/devtools/diff', { text1, text2 })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setDiffs(res.data!.diffs)
  }

  return (
    <div className="max-w-4xl space-y-4">
      <ToolHeader title="Diff Viewer" description="Compare two texts and see character-level differences." />
      <div className="grid grid-cols-2 gap-4">
        <TextArea label="Original" value={text1} onChange={e => setText1(e.target.value)} rows={8} placeholder="Original text..." />
        <TextArea label="Modified" value={text2} onChange={e => setText2(e.target.value)} rows={8} placeholder="Modified text..." />
      </div>
      <Button onClick={run} loading={loading}>Compare</Button>

      {diffs && (
        <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">DIFF OUTPUT</div>
          <div className="p-4 bg-bg font-mono text-sm leading-relaxed whitespace-pre-wrap break-all">
            {diffs.map((d, i) => {
              if (d.type === 'insert') return <ins key={i} className="bg-success/20 text-success no-underline">{d.text}</ins>
              if (d.type === 'delete') return <del key={i} className="bg-error/20 text-error no-underline">{d.text}</del>
              return <span key={i} className="text-primary">{d.text}</span>
            })}
          </div>
          <div className="px-4 py-2 bg-surface border-t border-border flex gap-4 text-xs font-mono">
            <span className="text-success">■ Added</span>
            <span className="text-error">■ Removed</span>
            <span className="text-muted">□ Unchanged</span>
          </div>
        </div>
      )}
    </div>
  )
}
