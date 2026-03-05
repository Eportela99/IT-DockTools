import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ToolHeader } from '../../ui/Badge'
import { Upload } from 'lucide-react'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function EXIFViewer() {
  const [data, setData] = useState<Record<string, unknown> | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const onDrop = useCallback(async (files: File[]) => {
    if (!files[0]) return
    const file = files[0]
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(file)
    setLoading(true)
    const fd = new FormData(); fd.append('file', file)
    const res = await api.postForm<Record<string, unknown>>('/files/exif', fd)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'No EXIF data found'); setData(null); return }
    setData(res.data!)
  }, [api])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false })

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="EXIF Metadata Viewer" description="Extract hidden metadata from images: camera, GPS, settings." />
      <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${isDragActive ? 'border-green bg-green/5' : 'border-border hover:border-green/50'}`}>
        <input {...getInputProps()} />
        {preview ? <img src={preview} alt="Preview" className="max-h-40 mx-auto rounded object-contain" /> : <><Upload size={24} className="text-muted mx-auto mb-2" /><p className="text-sm font-mono text-muted">Drop an image</p></>}
      </div>

      {loading && <div className="text-sm font-mono text-green cursor-blink">Reading EXIF</div>}

      {data && (
        <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">
            EXIF DATA · {Object.keys(data).length} fields
          </div>
          <div className="bg-bg max-h-96 overflow-auto divide-y divide-border/50">
            {Object.entries(data).map(([k, v]) => (
              <div key={k} className="flex gap-4 px-4 py-2">
                <span className="text-xs font-mono text-muted w-48 flex-shrink-0">{k}</span>
                <span className="text-xs font-mono text-primary break-all">
                  {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
