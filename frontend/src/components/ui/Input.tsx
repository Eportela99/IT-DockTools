import { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
}

export default function Input({ label, hint, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-mono text-muted uppercase tracking-wider">{label}</label>
      )}
      <input
        {...props}
        className={`
          w-full bg-bg border border-border rounded px-3 py-2
          font-mono text-sm text-primary placeholder:text-muted
          focus:outline-none focus:border-green/50 focus:ring-1 focus:ring-green/20
          transition-all
          ${className}
        `}
      />
      {hint && <span className="text-[11px] text-muted">{hint}</span>}
    </div>
  )
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
}

export function TextArea({ label, className = '', ...props }: TextAreaProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-mono text-muted uppercase tracking-wider">{label}</label>
      )}
      <textarea
        {...props}
        className={`
          w-full bg-bg border border-border rounded px-3 py-2
          font-mono text-sm text-primary placeholder:text-muted
          focus:outline-none focus:border-green/50 focus:ring-1 focus:ring-green/20
          transition-all resize-y
          ${className}
        `}
      />
    </div>
  )
}
