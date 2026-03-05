import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Network, Shield, FileText, Cpu, Code, Type, Server,
  ChevronDown, ChevronRight, Terminal, Menu, X, LucideIcon
} from 'lucide-react'
import { TOOLS, CATEGORY_LABELS, CATEGORY_ORDER } from '../../toolRegistry'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  network:    Network,
  crypto:     Shield,
  files:      FileText,
  generators: Cpu,
  devtools:   Code,
  text:       Type,
  system:     Server,
}

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    new Set(CATEGORY_ORDER)
  )
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentToolId = location.pathname.replace('/tools/', '')

  const toggleCategory = (cat: string) => {
    setOpenCategories(prev => {
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      return next
    })
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Terminal size={20} className="text-green flex-shrink-0" />
        {!collapsed && (
          <span className="font-mono font-bold text-sm text-green tracking-wider">
            IT TOOLBOX
          </span>
        )}
      </div>

      {/* Tools list */}
      <nav className="flex-1 overflow-y-auto py-2">
        {CATEGORY_ORDER.map(cat => {
          const tools = TOOLS.filter(t => t.category === cat)
          const Icon = CATEGORY_ICONS[cat] || Code
          const isOpen = openCategories.has(cat)

          return (
            <div key={cat} className="mb-1">
              {/* Category header */}
              <button
                onClick={() => toggleCategory(cat)}
                className="w-full flex items-center gap-2 px-3 py-2 text-muted hover:text-primary transition-colors group"
              >
                <Icon size={14} className="flex-shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left text-xs font-semibold uppercase tracking-wider">
                      {CATEGORY_LABELS[cat]}
                    </span>
                    {isOpen
                      ? <ChevronDown size={12} />
                      : <ChevronRight size={12} />}
                  </>
                )}
              </button>

              {/* Tool items */}
              {(isOpen || collapsed) && (
                <div>
                  {tools.map(tool => {
                    const active = tool.id === currentToolId
                    return (
                      <button
                        key={tool.id}
                        onClick={() => {
                          navigate('/tools/' + tool.id)
                          setMobileOpen(false)
                        }}
                        title={collapsed ? tool.name : undefined}
                        className={`
                          w-full flex items-center gap-2 px-4 py-1.5 text-left transition-all
                          text-sm font-mono
                          ${active
                            ? 'text-green bg-green/10 border-l-2 border-green'
                            : 'text-muted hover:text-primary hover:bg-white/5 border-l-2 border-transparent'
                          }
                        `}
                      >
                        {!collapsed && (
                          <span className="truncate">{tool.name}</span>
                        )}
                        {collapsed && (
                          <span className="w-2 h-2 rounded-full bg-current flex-shrink-0" />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-border">
        <button
          onClick={() => setCollapsed(v => !v)}
          className="w-full flex items-center justify-center gap-2 p-2 text-muted hover:text-primary transition-colors rounded"
        >
          {collapsed
            ? <ChevronRight size={14} />
            : <><X size={12} /><span className="text-xs">Collapse</span></>
          }
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`
          hidden md:flex flex-col
          bg-surface border-r border-border
          transition-all duration-200 flex-shrink-0
          ${collapsed ? 'w-14' : 'w-56'}
        `}
      >
        {sidebarContent}
      </aside>

      {/* Mobile hamburger */}
      <button
        className="md:hidden fixed top-3 left-3 z-50 p-2 bg-surface border border-border rounded text-muted"
        onClick={() => setMobileOpen(v => !v)}
      >
        <Menu size={16} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <aside className="w-64 bg-surface border-r border-border flex flex-col">
            {sidebarContent}
          </aside>
          <div className="flex-1 bg-black/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  )
}
