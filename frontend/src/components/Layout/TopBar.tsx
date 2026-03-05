import { Github, Search, Terminal } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { getToolById } from '../../toolRegistry'

interface TopBarProps {
  onOpenCmd: () => void
}

export default function TopBar({ onOpenCmd }: TopBarProps) {
  const location = useLocation()
  const toolId = location.pathname.replace('/tools/', '')
  const tool = getToolById(toolId)

  return (
    <header className="flex items-center gap-4 px-4 h-12 bg-surface border-b border-border flex-shrink-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 font-mono text-xs text-muted min-w-0">
        <Terminal size={12} className="text-green flex-shrink-0" />
        <span className="text-muted">~/</span>
        {tool && (
          <>
            <span className="text-muted">{tool.category}</span>
            <span className="text-muted">/</span>
            <span className="text-primary truncate">{tool.name}</span>
          </>
        )}
      </div>

      <div className="flex-1" />

      {/* Command palette trigger */}
      <button
        onClick={onOpenCmd}
        className="flex items-center gap-2 px-3 py-1.5 bg-bg border border-border rounded text-muted hover:text-primary hover:border-green/50 transition-all text-xs font-mono"
      >
        <Search size={12} />
        <span className="hidden sm:inline">Search tools</span>
        <kbd className="hidden sm:inline px-1 py-0.5 bg-surface rounded text-[10px] text-muted border border-border">
          Ctrl+K
        </kbd>
      </button>

      {/* GitHub link */}
      <a
        href="https://github.com"
        target="_blank"
        rel="noopener noreferrer"
        className="text-muted hover:text-primary transition-colors"
      >
        <Github size={16} />
      </a>

      {/* Status badge */}
      <div className="flex items-center gap-1.5 text-xs font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
        <span className="text-success hidden sm:inline">Online</span>
      </div>
    </header>
  )
}
