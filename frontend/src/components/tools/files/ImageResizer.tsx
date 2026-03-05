import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { Upload, Download } from 'lucide-react'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function ImageResizer() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [result, setResult] = useState<{ image: string; width: number; height: number; filename: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const onDrop = useCallback((files: File[]) => {
    if (!files[0]) return
    setFile(files[0]); setResult(null)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(files[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false })

  const resize = async () => {
    if (!file) { toast.error('Select an image'); return }
    if (!width && !height) { toast.error('Enter width or height'); return }
    setLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    if (width) fd.append('width', width)
    if (height) fd.append('height', height)
    const res = await api.postForm<{ image: string; width: number; height: number; filename: string }>('/files/image-resize', fd)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Resize failed'); return }
    setResult(res.data!)
  }

  const download = () => {
    if (!result) return
    const a = document.createElement('a'); a.href = result.image; a.download = result.filename; a.click()
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Image Resizer" description="Resize images. Leave one dimension empty to maintain aspect ratio." />
      <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${isDragActive ? 'border-green bg-green/5' : 'border-border hover:border-green/50'}`}>
        <input {...getInputProps()} />
        {preview ? <img src={preview} alt="Preview" className="max-h-40 mx-auto rounded object-contain" /> : <><Upload size={24} className="text-muted mx-auto mb-2" /><p className="text-sm font-mono text-muted">Drop image or click</p></>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Width (px)" value={width} onChange={e => setWidth(e.target.value)} type="number" placeholder="e.g. 800" />
        <Input label="Height (px)" value={height} onChange={e => setHeight(e.target.value)} type="number" placeholder="e.g. 600" />
      </div>
      <div className="flex gap-2">
        <Button onClick={resize} loading={loading} disabled={!file}>Resize</Button>
        {result && <Button onClick={download} variant="secondary"><Download size={14} /> Download ({result.width}×{result.height})</Button>}
      </div>
      {result && <img src={result.image} alt="Resized" className="max-h-40 rounded object-contain mt-2" />}
    </div>
  )
}
