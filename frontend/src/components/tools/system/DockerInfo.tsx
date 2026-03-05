import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

interface DockerData {
  containers: Record<string, unknown>[]
  images: Record<string, unknown>[]
  volumes: Record<string, unknown>[]
}

export default function DockerInfo() {
  const [data, setData] = useState<DockerData | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.get<DockerData>('/system/docker')
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Docker not available. Is /var/run/docker.sock mounted?'); return }
    setData(res.data!)
  }

  const Section = ({ title, items, columns }: { title: string; items: Record<string, unknown>[]; columns: string[] }) => (
    <div className="rounded-lg border border-border overflow-hidden">
      <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted flex items-center gap-2">
        {title}
        <Badge variant="cyan">{items.length}</Badge>
      </div>
      {items.length === 0 ? (
        <div className="p-4 text-xs text-muted font-mono text-center">None</div>
      ) : (
        <div className="overflow-auto max-h-48">
          <table className="w-full text-xs font-mono">
            <thead className="sticky top-0 bg-surface">
              <tr>{columns.map(c => <th key={c} className="px-3 py-2 text-left text-muted">{c}</th>)}</tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i} className="border-t border-border/50">
                  {columns.map(c => (
                    <td key={c} className="px-3 py-1.5 text-primary truncate max-w-xs">
                      {String(item[c] || item[c.toLowerCase()] || '-')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  return (
    <div className="max-w-4xl space-y-4">
      <ToolHeader title="Docker Info" description="Inspect running containers, images, and volumes." />
      <Button onClick={run} loading={loading}>Refresh</Button>
      {data && (
        <div className="space-y-4 animate-fade-in">
          <Section title="Containers" items={data.containers} columns={['Names', 'Image', 'Status', 'Ports']} />
          <Section title="Images" items={data.images} columns={['Repository', 'Tag', 'Size', 'CreatedAt']} />
          <Section title="Volumes" items={data.volumes} columns={['Name', 'Driver', 'Mountpoint']} />
        </div>
      )}
    </div>
  )
}
