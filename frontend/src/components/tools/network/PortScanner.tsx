import { useState, useCallback } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useWebSocket } from '../../../hooks/useWebSocket'
import { PortScanResult } from '../../../types'
import toast from 'react-hot-toast'
import { Copy } from 'lucide-react'

export default function PortScanner() {
  const [host, setHost] = useState('')
  const [ports, setPorts] = useState('21,22,25,53,80,443,3306,3389,5432,8080,8443')
  const [timeout, setTimeout_] = useState('1000')
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState<PortScanResult[]>([])
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)

  const { connect, send, disconnect } = useWebSocket<PortScanResult>('/ws/portscan', {
    onMessage(msg) {
      if (msg.data) setResults(prev => [...prev, msg.data!])
      if (msg.progress !== undefined) setProgress(msg.progress)
    },
    onDone(message) {
      setRunning(false)
      setDone(true)
      toast.success(message)
    },
    onError(err) {
      setRunning(false)
      toast.error(err)
    },
  })

  const run = useCallback(() => {
    if (!host.trim()) { toast.error('Enter a host'); return }
    setResults([])
    setProgress(0)
    setDone(false)
    setRunning(true)
    const ws = connect()
    ws.onopen = () => {
      send({ host: host.trim(), ports: ports.trim(), timeout: parseInt(timeout) })
    }
  }, [host, ports, timeout, connect, send])

  const stop = () => { disconnect(); setRunning(false) }

  const openPorts = results.filter(r => r.open)
  const copyResults = () => {
    const text = openPorts.map(r => `${r.port}\t${r.service}`).join('\n')
    navigator.clipboard.writeText(text)
    toast.success('Copied')
  }

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader
        title="Port Scanner"
        description="Scan TCP ports on a host. Results stream in real-time via WebSocket."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Input
            label="Host / IP"
            value={host}
            onChange={e => setHost(e.target.value)}
            placeholder="192.168.1.1 or example.com"
            onKeyDown={e => e.key === 'Enter' && run()}
          />
        </div>
        <Input
          label="Timeout (ms)"
          value={timeout}
          onChange={e => setTimeout_(e.target.value)}
          type="number"
          min={100}
          max={5000}
        />
      </div>

      <Input
        label="Ports (comma-separated or range)"
        value={ports}
        onChange={e => setPorts(e.target.value)}
        placeholder="80,443 or 1-1000"
        hint="Leave a range like 1-1000 to scan many ports"
      />

      <div className="flex items-center gap-2">
        <Button onClick={run} loading={running} disabled={running}>
          {running ? 'Scanning...' : 'Start Scan'}
        </Button>
        {running && (
          <Button onClick={stop} variant="danger" size="sm">Stop</Button>
        )}
        {results.length > 0 && (
          <Button onClick={() => { setResults([]); setDone(false) }} variant="secondary" size="sm">
            Clear
          </Button>
        )}
      </div>

      {/* Progress */}
      {running && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono text-muted">
            <span>Scanning ports...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-surface rounded-full h-1.5">
            <div
              className="bg-green h-1.5 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-border">
            <div className="text-xs font-mono text-muted">
              Results · <span className="text-green">{openPorts.length} open</span>
              {' / '}{results.length} scanned
              {done && ' · Complete'}
            </div>
            {openPorts.length > 0 && (
              <button onClick={copyResults} className="text-muted hover:text-primary transition-colors">
                <Copy size={13} />
              </button>
            )}
          </div>
          <div className="bg-bg max-h-80 overflow-y-auto">
            <table className="w-full text-xs font-mono">
              <thead className="sticky top-0 bg-surface">
                <tr>
                  <th className="px-4 py-2 text-left text-muted">Port</th>
                  <th className="px-4 py-2 text-left text-muted">Status</th>
                  <th className="px-4 py-2 text-left text-muted">Service</th>
                </tr>
              </thead>
              <tbody>
                {results
                  .filter(r => r.open)
                  .sort((a, b) => a.port - b.port)
                  .map(r => (
                    <tr key={r.port} className="border-t border-border/50">
                      <td className="px-4 py-1.5 text-cyan">{r.port}</td>
                      <td className="px-4 py-1.5 text-success">OPEN</td>
                      <td className="px-4 py-1.5 text-muted">{r.service}</td>
                    </tr>
                  ))
                }
                {results.length > 0 && openPorts.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-4 text-center text-muted">
                      No open ports found (yet)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
