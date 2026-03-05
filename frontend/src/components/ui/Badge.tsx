import { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'green' | 'cyan' | 'purple' | 'error' | 'warning' | 'muted'
}

const VARIANTS = {
  green:   'bg-green/10 text-green border border-green/30',
  cyan:    'bg-cyan/10 text-cyan border border-cyan/30',
  purple:  'bg-purple/10 text-purple border border-purple/30',
  error:   'bg-error/10 text-error border border-error/30',
  warning: 'bg-warning/10 text-warning border border-warning/30',
  muted:   'bg-surface text-muted border border-border',
}

export default function Badge({ children, variant = 'muted' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono ${VARIANTS[variant]}`}>
      {children}
    </span>
  )
}

export function ToolHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-mono font-bold text-primary mb-1">{title}</h1>
      <p className="text-sm text-muted">{description}</p>
    </div>
  )
}
