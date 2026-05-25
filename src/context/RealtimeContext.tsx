import { createContext, useContext, useState, type ReactNode } from 'react'

export type RealtimeStatus = 'connecting' | 'connected' | 'disconnected'

interface RealtimeContextType {
  status:    RealtimeStatus
  setStatus: (s: RealtimeStatus) => void
}

const RealtimeContext = createContext<RealtimeContextType | null>(null)

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<RealtimeStatus>('disconnected')
  return (
    <RealtimeContext.Provider value={{ status, setStatus }}>
      {children}
    </RealtimeContext.Provider>
  )
}

export function useRealtime() {
  const ctx = useContext(RealtimeContext)
  if (!ctx) throw new Error('useRealtime must be used within RealtimeProvider')
  return ctx
}
