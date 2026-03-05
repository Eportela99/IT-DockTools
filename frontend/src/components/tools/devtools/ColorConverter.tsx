import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

interface ColorData {
  hex: string
  rgb: { r: number; g: number; b: number }
  hsl: { h: number; s: number; l: number }
  cmyk: { c: number; m: number; y: number; k: number }
}

export default function ColorConverter() {
  const [color, setColor] = useState('#00FF41')
  const [from, setFrom] = useState('hex')
  const [data, setData] = useState<ColorData | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<ColorData>('/devtools/color', { color, from })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setData(res.data!)
  }

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success('Copied') }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Color Converter" description="Convert between HEX, RGB, HSL, and CMYK." />
      <div className="flex gap-2">
        {['hex', 'rgb'].map(f => (
          <button key={f} onClick={() => setFrom(f)}
            className={`px-4 py-1.5 rounded border font-mono text-xs uppercase transition-all ${from === f ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Input
          label={from === 'hex' ? 'HEX Color' : 'RGB Color'}
          value={color}
          onChange={e => setColor(e.target.value)}
          placeholder={from === 'hex' ? '#00FF41' : '0,255,65'}
          className="flex-1"
        />
        {from === 'hex' && (
          <div>
            <label className="text-xs font-mono text-muted uppercase tracking-wider block mb-1">Preview</label>
            <div className="w-10 h-10 rounded border border-border" style={{ backgroundColor: color }} />
          </div>
        )}
      </div>
      <Button onClick={run} loading={loading}>Convert</Button>

      {data && (
        <div className="space-y-2 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-lg border border-border shadow-lg" style={{ backgroundColor: data.hex }} />
            <div>
              <div className="text-lg font-mono font-bold text-primary">{data.hex}</div>
              <div className="text-xs text-muted">rgb({data.rgb.r}, {data.rgb.g}, {data.rgb.b})</div>
            </div>
          </div>
          {[
            { label: 'HEX', value: data.hex },
            { label: 'RGB', value: `rgb(${data.rgb.r}, ${data.rgb.g}, ${data.rgb.b})` },
            { label: 'HSL', value: `hsl(${data.hsl.h}, ${data.hsl.s}%, ${data.hsl.l}%)` },
            { label: 'CMYK', value: `cmyk(${data.cmyk.c}%, ${data.cmyk.m}%, ${data.cmyk.y}%, ${data.cmyk.k}%)` },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-3 px-4 py-2.5 bg-surface rounded border border-border">
              <span className="text-xs font-mono text-muted w-12">{f.label}</span>
              <code className="flex-1 text-xs font-mono text-green">{f.value}</code>
              <button onClick={() => copy(f.value)} className="text-muted hover:text-primary transition-colors"><Copy size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
