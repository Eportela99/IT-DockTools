import { useState, useMemo } from 'react'
import { ToolHeader } from '../../ui/Badge'
import { TextArea } from '../../ui/Input'

export default function WordCounter() {
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    const chars = text.length
    const charsNoSpace = text.replace(/\s/g, '').length
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length
    const readingTimeSec = Math.ceil((words / 200) * 60)
    const readingTime = readingTimeSec < 60
      ? `${readingTimeSec}s`
      : `${Math.floor(readingTimeSec / 60)}m ${readingTimeSec % 60}s`

    // Top words
    const wordMap = new Map<string, number>()
    text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean).forEach(w => {
      wordMap.set(w, (wordMap.get(w) || 0) + 1)
    })
    const topWords = [...wordMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)

    return { chars, charsNoSpace, words, sentences, paragraphs, readingTime, topWords }
  }, [text])

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="Word & Character Counter" description="Live text statistics including reading time." />
      <TextArea label="Text" value={text} onChange={e => setText(e.target.value)} rows={8} placeholder="Start typing or paste text here..." />

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.chars },
          { label: 'No Spaces', value: stats.charsNoSpace },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Paragraphs', value: stats.paragraphs },
          { label: 'Read Time', value: stats.readingTime },
        ].map(s => (
          <div key={s.label} className="bg-surface rounded border border-border p-3 text-center">
            <div className="text-xs text-muted font-mono mb-1">{s.label}</div>
            <div className="text-sm font-mono font-bold text-green">{s.value}</div>
          </div>
        ))}
      </div>

      {stats.topWords.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">TOP WORDS</div>
          <div className="flex flex-wrap gap-2 p-3">
            {stats.topWords.map(([word, count]) => (
              <div key={word} className="flex items-center gap-1 px-2 py-1 bg-bg rounded border border-border">
                <span className="text-xs font-mono text-primary">{word}</span>
                <span className="text-xs font-mono text-muted">×{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
