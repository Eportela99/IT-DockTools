import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { TOOLS } from '../toolRegistry'
import { Tool } from '../types'

interface CommandPaletteProps {
  onClose: () => void
}

export default function CommandPalette({ onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const filtered = query.trim()
    ? TOOLS.filter(t =>
        t.name.toLowerCase().includes(query.toLowerCase()) ||
        t.description.toLowerCase().includes(query.toLowerCase()) ||
        t.tags?.some(tag => tag.includes(query.toLowerCase()))
      )
    : TOOLS

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    setSelected(0)
  }, [query])

  const selectTool = (tool: Tool) => {
    navigate('/tools/' + tool.id)
    onClose()
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected(s => Math.min(s + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected(s => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      if (filtered[selected]) selectTool(filtered[selected])
    }
  }

  const categoryColors: Record<string, string> = {
    network:    'text-cyan',
    crypto:     'text-green',
    files:      'text-warning',
    generators: 'text-purple',
    devtools:   'text-cyan',
    text:       'text-success',
    system:     'text-error',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface border border-border rounded-xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKey}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search size={16} className="text-muted flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search tools..."
            className="flex-1 bg-transparent text-primary font-mono text-sm outline-none placeholder:text-muted"
          />
          <kbd className="text-[10px] text-muted border border-border rounded px-1 py-0.5 font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-muted font-mono text-sm">
              No tools found for "{query}"
            </div>
          ) : (
            filtered.map((tool, i) => (
              <button
                key={tool.id}
                onClick={() => selectTool(tool)}
                className={`
                  w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors
                  ${i === selected ? 'bg-white/5' : 'hover:bg-white/5'}
                `}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-primary">{tool.name}</span>
                    <span className={`text-[10px] font-mono uppercase ${categoryColors[tool.category] || 'text-muted'}`}>
                      {tool.category}
                    </span>
                  </div>
                  <div className="text-xs text-muted truncate">{tool.description}</div>
                </div>
                {i === selected && (
                  <kbd className="text-[10px] text-muted border border-border rounded px-1 py-0.5 font-mono flex-shrink-0">
                    Enter
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border flex items-center gap-4 text-[10px] text-muted font-mono">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
          <span className="ml-auto">{filtered.length} tools</span>
        </div>
      </div>
    </div>
  )
}
