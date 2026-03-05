import { useState, useCallback } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useWebSocket } from '../../../hooks/useWebSocket'
import toast from 'react-hot-toast'

interface Hop { hop: number; line: string }

export default function Traceroute() {
  const [host, setHost] = useState('')
  const [running, setRunning] = useState(false)
  const [hops, setHops] = useState<Hop[]>([])

  const { connect, send } = useWebSocket<Hop>('/ws/traceroute', {
    onMessage(msg) { if (msg.data) setHops(prev => [...prev, msg.data!]) },
    onDone() { setRunning(false); toast.success('Traceroute complete') },
    onError(err) { setRunning(false); toast.error(err) },
  })

  const run = useCallback(() => {
    if (!host.trim()) { toast.error('Enter a host'); return }
    setHops([])
    setRunning(true)
    const ws = connect()
    ws.onopen = () => send({ host: host.trim() })
  }, [host, connect, send])

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Traceroute" description="Trace the network path hop-by-hop to a destination." />
      <Input
        label="Host / IP"
        value={host}
        onChange={e => setHost(e.target.value)}
        placeholder="8.8.8.8 or google.com"
        onKeyDown={e => e.key === 'Enter' && run()}
      />
      <div className="flex gap-2">
        <Button onClick={run} loading={running} disabled={running}>
          {running ? 'Tracing...' : 'Traceroute'}
        </Button>
        {hops.length > 0 && !running && (
          <Button onClick={() => setHops([])} variant="secondary" size="sm">Clear</Button>
        )}
      </div>

      {hops.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-3 py-1.5 bg-surface border-b border-border text-xs font-mono text-muted">
            HOPS · {hops.length} found
          </div>
          <div className="bg-bg max-h-96 overflow-auto p-3 font-mono text-xs space-y-1">
            {hops.map((h, i) => (
              <div key={i} className="flex gap-3">
                <span className="text-muted w-6 flex-shrink-0">{i + 1}</span>
                <span className="text-cyan">{h.line}</span>
              </div>
            ))}
            {running && <div className="text-green cursor-blink mt-1">Tracing</div>}
          </div>
        </div>
      )}
    </div>
  )
}
