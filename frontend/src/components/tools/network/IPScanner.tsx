import { useState, useCallback } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useWebSocket } from '../../../hooks/useWebSocket'
import toast from 'react-hot-toast'

interface Host { ip: string; alive: boolean; hostname: string }

export default function IPScanner() {
  const [cidr, setCidr] = useState('192.168.1.0/24')
  const [running, setRunning] = useState(false)
  const [hosts, setHosts] = useState<Host[]>([])
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)

  const { connect, send, disconnect } = useWebSocket<Host>('/ws/ipscan', {
    onMessage(msg) {
      if (msg.data) setHosts(prev => [...prev, msg.data!])
      if (msg.progress !== undefined) setProgress(msg.progress)
    },
    onDone(message) { setRunning(false); setDone(true); toast.success(message) },
    onError(err) { setRunning(false); toast.error(err) },
  })

  const run = useCallback(() => {
    if (!cidr.trim()) { toast.error('Enter a CIDR'); return }
    setHosts([])
    setProgress(0)
    setDone(false)
    setRunning(true)
    const ws = connect()
    ws.onopen = () => send({ cidr: cidr.trim() })
  }, [cidr, connect, send])

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader
        title="IP Scanner"
        description="Sweep a subnet for live hosts. Requires NET_RAW capability in Docker."
      />
      <Input
        label="CIDR Range (max /24)"
        value={cidr}
        onChange={e => setCidr(e.target.value)}
        placeholder="192.168.1.0/24"
      />
      <div className="flex gap-2">
        <Button onClick={run} loading={running} disabled={running}>
          {running ? 'Scanning...' : 'Sweep Subnet'}
        </Button>
        {running && <Button onClick={() => { disconnect(); setRunning(false) }} variant="danger" size="sm">Stop</Button>}
      </div>

      {running && (
        <div className="w-full bg-surface rounded-full h-1.5">
          <div className="bg-cyan h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {hosts.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">
            LIVE HOSTS · {hosts.length} found{done ? ' · Complete' : ''}
          </div>
          <div className="bg-bg max-h-80 overflow-auto">
            <table className="w-full text-xs font-mono">
              <thead className="sticky top-0 bg-surface">
                <tr>
                  <th className="px-4 py-2 text-left text-muted">IP</th>
                  <th className="px-4 py-2 text-left text-muted">Hostname</th>
                </tr>
              </thead>
              <tbody>
                {hosts.map(h => (
                  <tr key={h.ip} className="border-t border-border/50">
                    <td className="px-4 py-1.5 text-cyan">{h.ip}</td>
                    <td className="px-4 py-1.5 text-muted">{h.hostname || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
