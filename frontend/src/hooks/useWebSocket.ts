import { useCallback, useEffect, useRef, useState } from 'react'
import { WSMessage } from '../types'

interface UseWebSocketOptions<T> {
  onMessage?: (msg: WSMessage<T>) => void
  onDone?: (msg: string) => void
  onError?: (msg: string) => void
}

export function useWebSocket<T = unknown>(path: string, opts: UseWebSocketOptions<T> = {}) {
  const wsRef = useRef<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const optsRef = useRef(opts)
  optsRef.current = opts

  const connect = useCallback(() => {
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const url = `${proto}://${window.location.host}${path}`
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onerror = () => setConnected(false)
    ws.onmessage = (evt) => {
      try {
        const msg: WSMessage<T> = JSON.parse(evt.data)
        if (msg.type === 'done') {
          optsRef.current.onDone?.(msg.message || 'Done')
        } else if (msg.type === 'error') {
          optsRef.current.onError?.(msg.message || 'Unknown error')
        } else {
          optsRef.current.onMessage?.(msg)
        }
      } catch {
        // ignore parse errors
      }
    }
    return ws
  }, [path])

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  const disconnect = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
    setConnected(false)
  }, [])

  useEffect(() => {
    return () => {
      wsRef.current?.close()
    }
  }, [])

  return { connect, send, disconnect, connected }
}
