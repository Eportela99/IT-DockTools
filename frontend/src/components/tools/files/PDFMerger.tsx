import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { Upload, Download, X } from 'lucide-react'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function PDFMerger() {
  const [files, setFiles] = useState<File[]>([])
  const [result, setResult] = useState<{ pdf: string; filename: string; size: number } | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const onDrop = useCallback((dropped: File[]) => {
    setFiles(prev => [...prev, ...dropped.filter(f => f.type === 'application/pdf')])
    setResult(null)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': ['.pdf'] } })

  const merge = async () => {
    if (files.length < 2) { toast.error('Add at least 2 PDF files'); return }
    setLoading(true)
    const fd = new FormData()
    files.forEach(f => fd.append('files', f))
    const res = await api.postForm<{ pdf: string; filename: string; size: number }>('/files/pdf-merge', fd)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Merge failed'); return }
    setResult(res.data!)
    toast.success('PDFs merged!')
  }

  const download = () => {
    if (!result) return
    const a = document.createElement('a'); a.href = result.pdf; a.download = result.filename; a.click()
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="PDF Merger" description="Merge multiple PDFs into a single file." />

      <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${isDragActive ? 'border-green bg-green/5' : 'border-border hover:border-green/50'}`}>
        <input {...getInputProps()} />
        <Upload size={24} className="text-muted mx-auto mb-2" />
        <p className="text-sm font-mono text-muted">Drop PDF files here (add multiple)</p>
      </div>

      {files.length > 0 && (
        <div className="space-y-1">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2 bg-surface rounded border border-border">
              <span className="text-xs text-muted font-mono w-5">{i + 1}.</span>
              <span className="flex-1 text-xs font-mono text-primary truncate">{f.name}</span>
              <span className="text-xs text-muted">{(f.size / 1024).toFixed(0)} KB</span>
              <button onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))} className="text-muted hover:text-error transition-colors">
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Button onClick={merge} loading={loading} disabled={files.length < 2}>Merge {files.length} PDFs</Button>
        {result && <Button onClick={download} variant="secondary"><Download size={14} /> Download ({(result.size / 1024).toFixed(0)} KB)</Button>}
      </div>
    </div>
  )
}
