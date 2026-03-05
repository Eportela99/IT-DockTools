import { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md'
  type?: 'button' | 'submit'
  className?: string
}

export default function Button({
  children,
  onClick,
  disabled,
  loading,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
}: ButtonProps) {
  const base = 'inline-flex items-center gap-2 font-mono font-medium transition-all rounded border disabled:opacity-40 disabled:cursor-not-allowed'
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
  }
  const variants = {
    primary: 'bg-green/10 border-green text-green hover:bg-green/20 hover:shadow-neon active:scale-95',
    secondary: 'bg-surface border-border text-muted hover:text-primary hover:border-muted active:scale-95',
    danger: 'bg-error/10 border-error text-error hover:bg-error/20 active:scale-95',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading && (
        <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
}
