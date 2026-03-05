import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ToolHeader } from '../../ui/Badge'
import { Copy, Upload } from 'lucide-react'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface HashResult { size: number; md5: string; sha256: string; sha512: string }

export default function FileHash() {
  const [result, setResult] = useState<HashResult | null>(null)
  const [filename, setFilename] = useState('')
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const onDrop = useCallback(async (files: File[]) => {
    if (!files[0]) return
    const file = files[0]
    setFilename(file.name)
    setLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await api.postForm<HashResult>('/files/hash', fd)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setResult(res.data!)
  }, [api])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false })
  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="File Hash Verifier" description="Compute MD5, SHA256, SHA512 checksums for any file." />
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          isDragActive ? 'border-green bg-green/5' : 'border-border hover:border-green/50'
        }`}
      >
        <input {...getInputProps()} />
        <Upload size={24} className="text-muted mx-auto mb-3" />
        <p className="text-sm font-mono text-muted">
          {isDragActive ? 'Drop the file here...' : 'Drop a file or click to browse'}
        </p>
      </div>

      {loading && <div className="text-sm font-mono text-green cursor-blink">Hashing file</div>}

      {result && (
        <div className="space-y-2 animate-fade-in">
          <div className="text-xs text-muted font-mono">{filename} · {(result.size / 1024).toFixed(1)} KB</div>
          {[
            { label: 'MD5', value: result.md5 },
            { label: 'SHA256', value: result.sha256 },
            { label: 'SHA512', value: result.sha512 },
          ].map(h => (
            <div key={h.label} className="rounded-lg border border-border overflow-hidden">
              <div className="px-4 py-1.5 bg-surface border-b border-border text-xs font-mono text-muted">{h.label}</div>
              <div className="flex items-center gap-3 px-4 py-3 bg-bg">
                <code className="flex-1 text-xs font-mono text-green break-all">{h.value}</code>
                <button onClick={() => copy(h.value)} className="text-muted hover:text-primary transition-colors flex-shrink-0">
                  <Copy size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
