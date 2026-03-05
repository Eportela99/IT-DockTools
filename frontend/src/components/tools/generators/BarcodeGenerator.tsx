import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BarcodeGenerator() {
  const [content, setContent] = useState('')
  const [type, setType] = useState('CODE128')
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!content.trim()) { toast.error('Enter content'); return }
    setLoading(true)
    const res = await api.post<{ image: string }>('/generators/barcode', { content: content.trim(), type, width: 300, height: 100 })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setImage(res.data!.image)
  }

  const download = () => {
    if (!image) return
    const a = document.createElement('a'); a.href = image; a.download = 'barcode.png'; a.click()
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Barcode Generator" description="Generate Code128 and EAN-13 barcodes." />
      <div className="flex gap-2">
        {['CODE128', 'EAN13'].map(t => (
          <button key={t} onClick={() => setType(t)}
            className={`px-4 py-1.5 rounded border font-mono text-xs transition-all ${type === t ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {t}
          </button>
        ))}
      </div>
      <Input label="Content" value={content} onChange={e => setContent(e.target.value)}
        placeholder={type === 'EAN13' ? '12 digits (EAN-13)' : 'Any text'}
        onKeyDown={e => e.key === 'Enter' && run()} />
      <div className="flex gap-2">
        <Button onClick={run} loading={loading}>Generate</Button>
        {image && <Button onClick={download} variant="secondary"><Download size={14} /> Download</Button>}
      </div>
      {image && (
        <div className="flex justify-center p-6 bg-white rounded-lg border border-border">
          <img src={image} alt="Barcode" className="max-h-24" />
        </div>
      )}
    </div>
  )
}
