import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Input, { TextArea } from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface Match { match: string; start: number; end: number; groups?: string[] }
interface RegexResult { matches: string[]; matchDetails: Match[]; count: number; isMatch: boolean }

export default function RegexTester() {
  const [pattern, setPattern] = useState('')
  const [text, setText] = useState('')
  const [flags, setFlags] = useState('g')
  const [result, setResult] = useState<RegexResult | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!pattern.trim()) { toast.error('Enter a pattern'); return }
    setLoading(true)
    const res = await api.post<RegexResult>('/devtools/regex', { pattern, text, flags })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Invalid regex'); return }
    setResult(res.data!)
  }

  // Highlight matches in text
  const highlighted = () => {
    if (!result || !text || result.matchDetails.length === 0) return null
    const parts: { text: string; highlight: boolean }[] = []
    let pos = 0
    for (const m of result.matchDetails) {
      if (m.start > pos) parts.push({ text: text.slice(pos, m.start), highlight: false })
      parts.push({ text: text.slice(m.start, m.end), highlight: true })
      pos = m.end
    }
    if (pos < text.length) parts.push({ text: text.slice(pos), highlight: false })
    return parts
  }
  const parts = highlighted()

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="Regex Tester" description="Test regular expressions with live match highlighting." />
      <div className="grid grid-cols-4 gap-3">
        <div className="col-span-3">
          <Input label="Pattern" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="([a-z]+)\d+" onKeyDown={e => e.key === 'Enter' && run()} />
        </div>
        <Input label="Flags" value={flags} onChange={e => setFlags(e.target.value)} placeholder="g i m" />
      </div>
      <TextArea label="Test String" value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Text to test..." />
      <Button onClick={run} loading={loading}>Test Pattern</Button>

      {result && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <Badge variant={result.isMatch ? 'green' : 'error'}>{result.isMatch ? 'Match' : 'No Match'}</Badge>
            {result.isMatch && <Badge variant="cyan">{result.count} match{result.count !== 1 ? 'es' : ''}</Badge>}
          </div>

          {parts && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">HIGHLIGHTED</div>
              <div className="p-4 bg-bg font-mono text-sm leading-relaxed break-all">
                {parts.map((p, i) => (
                  p.highlight
                    ? <mark key={i} className="bg-green/30 text-green rounded px-0.5">{p.text}</mark>
                    : <span key={i} className="text-primary">{p.text}</span>
                ))}
              </div>
            </div>
          )}

          {result.matchDetails.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">MATCHES</div>
              <div className="divide-y divide-border/50 max-h-48 overflow-auto">
                {result.matchDetails.map((m, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-2">
                    <span className="text-muted text-xs w-4">{i + 1}</span>
                    <code className="text-green text-xs font-mono">{m.match}</code>
                    <span className="text-muted text-xs">pos {m.start}–{m.end}</span>
                    {m.groups && m.groups.length > 0 && (
                      <div className="flex gap-1">
                        {m.groups.map((g, j) => g !== undefined && (
                          <Badge key={j} variant="purple">g{j + 1}: {g}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
