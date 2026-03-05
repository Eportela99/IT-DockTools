import { useState, useCallback } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useWebSocket } from '../../../hooks/useWebSocket'
import { PingResult } from '../../../types'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import toast from 'react-hot-toast'

export default function PingTool() {
  const [host, setHost] = useState('')
  const [count, setCount] = useState('8')
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState<PingResult[]>([])
  const [done, setDone] = useState(false)

  const { connect, send } = useWebSocket<PingResult>('/ws/ping', {
    onMessage(msg) {
      if (msg.data) setResults(prev => [...prev, msg.data!])
    },
    onDone() {
      setRunning(false)
      setDone(true)
    },
    onError(err) {
      setRunning(false)
      toast.error(err)
    },
  })

  const run = useCallback(() => {
    if (!host.trim()) { toast.error('Enter a host'); return }
    setResults([])
    setDone(false)
    setRunning(true)
    const ws = connect()
    ws.onopen = () => send({ host: host.trim(), count: parseInt(count) || 4 })
  }, [host, count, connect, send])

  const successful = results.filter(r => r.status === 'ok')
  const avg = successful.length ? (successful.reduce((s, r) => s + r.ms, 0) / successful.length).toFixed(2) : '-'
  const min = successful.length ? Math.min(...successful.map(r => r.ms)).toFixed(2) : '-'
  const max = successful.length ? Math.max(...successful.map(r => r.ms)).toFixed(2) : '-'
  const loss = results.length ? ((results.filter(r => r.status === 'timeout').length / results.length) * 100).toFixed(0) : '0'

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="Ping" description="ICMP ping a host and visualize latency." />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Host / IP"
          value={host}
          onChange={e => setHost(e.target.value)}
          placeholder="8.8.8.8 or google.com"
          onKeyDown={e => e.key === 'Enter' && run()}
        />
        <Input
          label="Count"
          value={count}
          onChange={e => setCount(e.target.value)}
          type="number"
          min={1}
          max={20}
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={run} loading={running} disabled={running}>
          {running ? 'Pinging...' : 'Start Ping'}
        </Button>
        {results.length > 0 && !running && (
          <Button onClick={() => { setResults([]); setDone(false) }} variant="secondary" size="sm">Clear</Button>
        )}
      </div>

      {/* Stats */}
      {results.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Avg', value: avg + ' ms' },
            { label: 'Min', value: min + ' ms' },
            { label: 'Max', value: max + ' ms' },
            { label: 'Loss', value: loss + '%', warn: parseInt(loss) > 10 },
          ].map(stat => (
            <div key={stat.label} className="bg-surface rounded border border-border p-3 text-center">
              <div className="text-xs text-muted font-mono mb-1">{stat.label}</div>
              <div className={`text-sm font-mono font-bold ${stat.warn ? 'text-error' : 'text-green'}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      {results.length > 1 && (
        <div className="rounded-lg border border-border p-4 bg-surface">
          <div className="text-xs font-mono text-muted mb-3">Latency (ms)</div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={results}>
              <CartesianGrid strokeDasharray="2 4" stroke="#1e1e2e" />
              <XAxis dataKey="seq" tick={{ fill: '#6272A4', fontSize: 10, fontFamily: 'monospace' }} />
              <YAxis tick={{ fill: '#6272A4', fontSize: 10, fontFamily: 'monospace' }} />
              <Tooltip
                contentStyle={{ background: '#111118', border: '1px solid #1e1e2e', fontFamily: 'monospace', fontSize: 12 }}
                labelStyle={{ color: '#6272A4' }}
                itemStyle={{ color: '#00FF41' }}
              />
              <Line
                type="monotone"
                dataKey="ms"
                stroke="#00FF41"
                strokeWidth={2}
                dot={{ fill: '#00FF41', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Raw output */}
      {results.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-3 py-1.5 bg-surface border-b border-border text-xs font-mono text-muted">
            RESULTS
          </div>
          <div className="bg-bg max-h-40 overflow-auto p-3 font-mono text-xs space-y-0.5">
            {results.map(r => (
              <div key={r.seq} className={r.status === 'ok' ? 'text-success' : 'text-error'}>
                [{r.seq}] {r.status === 'ok' ? `${r.ms} ms` : 'Request timeout'}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
