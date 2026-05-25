import { useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useRealtime } from '../context/RealtimeContext'

const WS_BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/^http/, 'ws')

export interface DeltaMessage {
  type:  'inventory_delta'
  sku:   string
  name:  string
  delta: number
}

export function useRealtimeInventory(onDelta: (msg: DeltaMessage) => void) {
  const { token }    = useAuth()
  const { setStatus } = useRealtime()
  const wsRef        = useRef<WebSocket | null>(null)
  const retryRef     = useRef<ReturnType<typeof setTimeout>>()
  const retryDelay   = useRef(1000)
  const onDeltaRef   = useRef(onDelta)
  onDeltaRef.current = onDelta

  const connect = useCallback(() => {
    if (!token) return
    setStatus('connecting')

    const ws = new WebSocket(`${WS_BASE}/ws?token=${encodeURIComponent(token)}`)
    wsRef.current = ws

    ws.onopen = () => {
      setStatus('connected')
      retryDelay.current = 1000
    }

    ws.onmessage = (e: MessageEvent) => {
      try {
        const msg = JSON.parse(e.data as string) as DeltaMessage
        if (msg.type === 'inventory_delta') onDeltaRef.current(msg)
      } catch { /* ignore */ }
    }

    ws.onclose = (e: CloseEvent) => {
      setStatus('disconnected')
      if (e.code === 4001) return // invalid token — don't retry
      retryRef.current = setTimeout(() => {
        retryDelay.current = Math.min(retryDelay.current * 2, 30_000)
        connect()
      }, retryDelay.current)
    }

    ws.onerror = () => ws.close()
  }, [token, setStatus])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(retryRef.current)
      wsRef.current?.close()
      setStatus('disconnected')
    }
  }, [connect, setStatus])
}
