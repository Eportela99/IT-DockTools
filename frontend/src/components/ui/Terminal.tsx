import { useRef } from 'react'
import { Copy, Download } from 'lucide-react'
import toast from 'react-hot-toast'

interface TerminalProps {
  output: string | null
  loading?: boolean
  language?: string
  downloadFilename?: string
  downloadMime?: string
  minHeight?: string
  label?: string
}

export default function Terminal({
  output,
  loading = false,
  downloadFilename,
  downloadMime = 'text/plain',
  minHeight = 'min-h-[200px]',
  label = 'OUTPUT',
}: TerminalProps) {
  const ref = useRef<HTMLPreElement>(null)

  const copy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    toast.success('Copied to clipboard')
  }

  const download = () => {
    if (!output) return
    const blob = new Blob([output], { type: downloadMime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = downloadFilename || 'output.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-surface border-b border-border">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-error" />
          <span className="w-2.5 h-2.5 rounded-full bg-warning" />
          <span className="w-2.5 h-2.5 rounded-full bg-success" />
          <span className="ml-2 text-[10px] text-muted font-mono uppercase tracking-wider">{label}</span>
        </div>
        <div className="flex items-center gap-1">
          {output && (
            <>
              <button
                onClick={copy}
                className="p-1 text-muted hover:text-primary transition-colors rounded"
                title="Copy to clipboard"
              >
                <Copy size={12} />
              </button>
              {downloadFilename && (
                <button
                  onClick={download}
                  className="p-1 text-muted hover:text-primary transition-colors rounded"
                  title="Download"
                >
                  <Download size={12} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className={`bg-bg ${minHeight} relative`}>
        {loading ? (
          <div className="flex items-center gap-2 p-4 font-mono text-sm text-green">
            <span>Running</span>
            <span className="cursor-blink" />
          </div>
        ) : output ? (
          <pre
            ref={ref}
            className="p-4 font-mono text-xs text-primary overflow-auto whitespace-pre-wrap break-all leading-relaxed"
          >
            {output}
          </pre>
        ) : (
          <div className="flex items-center justify-center h-full p-4 text-muted font-mono text-xs">
            Run the tool to see output here
          </div>
        )}
      </div>
    </div>
  )
}
