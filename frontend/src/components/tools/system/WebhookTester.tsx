import { useState, useCallback } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import { useApi } from '../../../hooks/useApi'
import { useWebSocket } from '../../../hooks/useWebSocket'
import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'

interface WebhookEvent {
  method: string; headers: Record<string, string>; body: unknown
  raw: string; timestamp: string; ip: string
}

export default function WebhookTester() {
  const [webhookId, setWebhookId] = useState<string | null>(null)
  const [events, setEvents] = useState<WebhookEvent[]>([])
  const [listening, setListening] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const api = useApi()

  const { connect, send } = useWebSocket<WebhookEvent>('/ws/webhook/' + webhookId, {
    onMessage(msg) { if (msg.data) { setEvents(prev => [msg.data!, ...prev]); toast('New webhook received!') } },
    onError(err) { toast.error(err); setListening(false) },
  })

  const create = async () => {
    const res = await api.post<{ id: string; url: string }>('/system/webhook', {})
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setWebhookId(res.data!.id)
    setEvents([])
    setListening(false)
  }

  const startListening = useCallback(() => {
    if (!webhookId) return
    setListening(true)
    const ws = connect()
    ws.onopen = () => { /* connected */ }
  }, [webhookId, connect])

  const webhookUrl = webhookId ? `${window.location.origin}/webhook/${webhookId}` : null

  return (
    <div className="max-w-3xl space-y-4">
      <ToolHeader title="Webhook Tester" description="Generate a unique URL and capture incoming requests in real-time." />

      <div className="flex gap-2">
        <Button onClick={create}>Create New Webhook</Button>
        {webhookId && !listening && <Button onClick={startListening} variant="secondary">Start Listening</Button>}
      </div>

      {webhookUrl && (
        <div className="p-4 bg-surface rounded-lg border border-green/30">
          <div className="text-xs font-mono text-muted mb-2">Webhook URL (POST to this):</div>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-sm font-mono text-green break-all">{webhookUrl}</code>
            <button onClick={() => { navigator.clipboard.writeText(webhookUrl); toast.success('Copied') }} className="text-muted hover:text-primary transition-colors flex-shrink-0"><Copy size={14} /></button>
          </div>
          {listening && (
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-xs text-success font-mono">Listening for requests...</span>
            </div>
          )}
        </div>
      )}

      {events.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {/* Event list */}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">{events.length} EVENTS</div>
            <div className="divide-y divide-border/50 max-h-80 overflow-auto">
              {events.map((e, i) => (
                <button key={i} onClick={() => setSelected(i)}
                  className={`w-full flex items-start gap-3 px-4 py-2.5 text-left transition-colors ${selected === i ? 'bg-white/5' : 'hover:bg-white/5'}`}>
                  <Badge variant="cyan">{e.method}</Badge>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-mono text-muted">{e.timestamp}</div>
                    <div className="text-xs text-muted">{e.ip}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Event detail */}
          {selected !== null && events[selected] && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">PAYLOAD</div>
              <pre className="p-3 bg-bg text-xs font-mono text-primary overflow-auto max-h-80">
                {JSON.stringify({ method: events[selected].method, headers: events[selected].headers, body: events[selected].body }, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
