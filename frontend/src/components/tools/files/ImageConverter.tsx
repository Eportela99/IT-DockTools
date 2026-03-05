import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { Upload, Download } from 'lucide-react'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function ImageConverter() {
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState('png')
  const [result, setResult] = useState<{ image: string; filename: string; size: number } | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const onDrop = useCallback((files: File[]) => {
    if (!files[0]) return
    setFile(files[0])
    setResult(null)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(files[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false })

  const convert = async () => {
    if (!file) { toast.error('Select an image'); return }
    setLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('format', format)
    const res = await api.postForm<{ image: string; filename: string; size: number }>('/files/image-convert', fd)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Conversion failed'); return }
    setResult(res.data!)
  }

  const download = () => {
    if (!result) return
    const a = document.createElement('a')
    a.href = result.image
    a.download = result.filename
    a.click()
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Image Converter" description="Convert images between PNG, JPEG, and WEBP formats." />

      <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${isDragActive ? 'border-green bg-green/5' : 'border-border hover:border-green/50'}`}>
        <input {...getInputProps()} />
        {preview ? (
          <img src={preview} alt="Preview" className="max-h-40 mx-auto rounded object-contain" />
        ) : (
          <><Upload size={24} className="text-muted mx-auto mb-2" /><p className="text-sm font-mono text-muted">Drop an image or click to browse</p></>
        )}
      </div>

      <div className="flex gap-2">
        {['png', 'jpeg'].map(f => (
          <button key={f} onClick={() => setFormat(f)}
            className={`px-4 py-1.5 rounded border font-mono text-xs uppercase transition-all ${format === f ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Button onClick={convert} loading={loading} disabled={!file}>Convert to {format.toUpperCase()}</Button>
        {result && <Button onClick={download} variant="secondary"><Download size={14} /> Download</Button>}
      </div>

      {result && (
        <div className="text-xs font-mono text-muted">
          Output: {result.filename} · {(result.size / 1024).toFixed(1)} KB
          <img src={result.image} alt="Result" className="mt-3 max-h-40 rounded object-contain" />
        </div>
      )}
    </div>
  )
}
