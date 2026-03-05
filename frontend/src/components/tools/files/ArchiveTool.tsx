import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { Upload, Download, Archive } from 'lucide-react'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface FileEntry { name: string; size: number; isDir: boolean; content?: string }

export default function ArchiveTool() {
  const [mode, setMode] = useState<'create' | 'extract'>('create')
  const [files, setFiles] = useState<File[]>([])
  const [extractResult, setExtractResult] = useState<FileEntry[] | null>(null)
  const [createResult, setCreateResult] = useState<{ archive: string; filename: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const onDrop = useCallback((dropped: File[]) => {
    if (mode === 'extract') setFiles([dropped[0]])
    else setFiles(prev => [...prev, ...dropped])
    setCreateResult(null); setExtractResult(null)
  }, [mode])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: mode === 'create',
    accept: mode === 'extract' ? { 'application/zip': ['.zip'] } : undefined,
  })

  const run = async () => {
    if (files.length === 0) { toast.error('Select files'); return }
    setLoading(true)
    const fd = new FormData()
    if (mode === 'create') {
      files.forEach(f => fd.append('files', f))
      const res = await api.postForm<{ archive: string; filename: string }>('/files/archive-create', fd)
      setLoading(false)
      if (!res.success) { toast.error(res.error || 'Failed'); return }
      setCreateResult(res.data!)
    } else {
      fd.append('file', files[0])
      const res = await api.postForm<{ files: FileEntry[] }>('/files/archive-extract', fd)
      setLoading(false)
      if (!res.success) { toast.error(res.error || 'Failed'); return }
      setExtractResult(res.data!.files)
    }
  }

  const download = () => {
    if (!createResult) return
    const a = document.createElement('a'); a.href = createResult.archive; a.download = createResult.filename; a.click()
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Archive Tool" description="Create or extract ZIP archives." />
      <div className="flex gap-2">
        {(['create', 'extract'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setFiles([]); setCreateResult(null); setExtractResult(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${mode === m ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {m === 'create' ? 'Create ZIP' : 'Extract ZIP'}
          </button>
        ))}
      </div>

      <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${isDragActive ? 'border-green bg-green/5' : 'border-border hover:border-green/50'}`}>
        <input {...getInputProps()} />
        <Archive size={24} className="text-muted mx-auto mb-2" />
        <p className="text-sm font-mono text-muted">
          {mode === 'create' ? `Drop files to add (${files.length} selected)` : 'Drop a ZIP file to extract'}
        </p>
      </div>

      {files.length > 0 && mode === 'create' && (
        <div className="text-xs font-mono text-muted">{files.map(f => f.name).join(', ')}</div>
      )}

      <div className="flex gap-2">
        <Button onClick={run} loading={loading} disabled={files.length === 0}>{mode === 'create' ? 'Create ZIP' : 'Extract'}</Button>
        {createResult && <Button onClick={download} variant="secondary"><Download size={14} /> Download ZIP</Button>}
      </div>

      {extractResult && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">
            CONTENTS · {extractResult.length} files
          </div>
          <div className="bg-bg max-h-64 overflow-auto divide-y divide-border/50">
            {extractResult.map((f, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-2">
                <span className="text-muted text-xs">{f.isDir ? '📁' : '📄'}</span>
                <span className="text-xs font-mono text-primary flex-1">{f.name}</span>
                <span className="text-xs text-muted">{f.isDir ? '' : (f.size / 1024).toFixed(1) + ' KB'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
