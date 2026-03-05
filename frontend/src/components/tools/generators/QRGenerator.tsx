import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'

export default function QRGenerator() {
  const [content, setContent] = useState('')
  const [size, setSize] = useState('256')
  const [level, setLevel] = useState('medium')
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!content.trim()) { toast.error('Enter content'); return }
    setLoading(true)
    const res = await api.post<{ image: string }>('/generators/qrcode', { content: content.trim(), size: parseInt(size), level })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setImage(res.data!.image)
  }

  const download = () => {
    if (!image) return
    const a = document.createElement('a'); a.href = image; a.download = 'qrcode.png'; a.click()
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="QR Code Generator" description="Generate QR codes from any text, URL, or data." />
      <Input label="Content" value={content} onChange={e => setContent(e.target.value)} placeholder="https://example.com or any text" onKeyDown={e => e.key === 'Enter' && run()} />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Size (px)" type="number" value={size} onChange={e => setSize(e.target.value)} min={128} max={1024} />
        <div className="flex flex-col gap-1">
          <label className="text-xs font-mono text-muted uppercase tracking-wider">Error Correction</label>
          <select value={level} onChange={e => setLevel(e.target.value)}
            className="bg-bg border border-border rounded px-3 py-2 font-mono text-sm text-primary focus:outline-none focus:border-green/50">
            <option value="low">Low (7%)</option>
            <option value="medium">Medium (15%)</option>
            <option value="high">High (25%)</option>
            <option value="highest">Highest (30%)</option>
          </select>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={run} loading={loading}>Generate QR</Button>
        {image && <Button onClick={download} variant="secondary"><Download size={14} /> Download PNG</Button>}
      </div>
      {image && (
        <div className="flex justify-center p-6 bg-white rounded-lg border border-border">
          <img src={image} alt="QR Code" className="max-w-xs" />
        </div>
      )}
    </div>
  )
}
