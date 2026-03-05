import { useState, useEffect, useRef } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import { useApi } from '../../../hooks/useApi'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { SystemStats as Stats } from '../../../types'

export default function SystemStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [history, setHistory] = useState<{ time: string; cpu: number; mem: number }[]>([])
  const [polling, setPolling] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const api = useApi()

  const fetch_ = async () => {
    const res = await api.get<Stats>('/system/stats')
    if (res.success && res.data) {
      setStats(res.data)
      const now = new Date().toLocaleTimeString()
      setHistory(prev => [...prev.slice(-30), {
        time: now,
        cpu: parseFloat(res.data!.cpu.percent),
        mem: parseFloat(res.data!.memory.percent),
      }])
    }
  }

  const togglePolling = () => {
    if (polling) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setPolling(false)
    } else {
      setPolling(true)
      fetch_()
      intervalRef.current = setInterval(fetch_, 2000)
    }
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const MeterBar = ({ label, percent, detail }: { label: string; percent: string; detail: string }) => (
    <div className="p-4 bg-surface rounded-lg border border-border">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-mono text-muted">{label}</span>
        <span className="text-sm font-mono font-bold text-green">{percent}%</span>
      </div>
      <div className="w-full bg-bg rounded-full h-2 mb-1">
        <div className="bg-green h-2 rounded-full transition-all" style={{ width: percent + '%' }} />
      </div>
      <div className="text-xs text-muted font-mono">{detail}</div>
    </div>
  )

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="System Stats" description="Live CPU, memory, and disk usage of the container." />
      <div className="flex gap-2">
        <Button onClick={togglePolling} variant={polling ? 'danger' : 'primary'}>
          {polling ? 'Stop Polling' : 'Start Live Monitoring'}
        </Button>
        <Button onClick={fetch_} variant="secondary" size="sm">Refresh Once</Button>
      </div>

      {stats && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-3 gap-3">
            <MeterBar label="CPU" percent={stats.cpu.percent} detail={stats.cpu.model || `${stats.cpu.cores} cores`} />
            <MeterBar label="Memory" percent={stats.memory.percent} detail={`${stats.memory.usedHuman} / ${stats.memory.totalHuman}`} />
            <MeterBar label="Disk" percent={stats.disk.percent} detail={`${stats.disk.usedHuman} / ${stats.disk.totalHuman}`} />
          </div>

          {history.length > 1 && (
            <div className="rounded-lg border border-border p-4 bg-surface">
              <div className="text-xs font-mono text-muted mb-3">CPU & Memory History</div>
              <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={history}>
                  <XAxis dataKey="time" tick={{ fill: '#6272A4', fontSize: 9 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#6272A4', fontSize: 9 }} />
                  <Tooltip contentStyle={{ background: '#111118', border: '1px solid #1e1e2e', fontFamily: 'monospace', fontSize: 11 }} />
                  <Area type="monotone" dataKey="cpu" stroke="#00FF41" fill="rgba(0,255,65,0.1)" strokeWidth={2} name="CPU %" />
                  <Area type="monotone" dataKey="mem" stroke="#00D4FF" fill="rgba(0,212,255,0.1)" strokeWidth={2} name="Mem %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
