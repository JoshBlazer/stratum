import { createContext, useContext, useState, type ReactNode } from 'react'

export interface NotificationPrefs {
  reorder:      boolean
  expiry:       boolean
  anomaly:      boolean
  criticalOnly: boolean
}

interface SettingsContextType {
  notifPrefs:    NotificationPrefs
  setNotifPrefs: (prefs: NotificationPrefs) => void
}

const DEFAULTS: NotificationPrefs = {
  reorder:      true,
  expiry:       true,
  anomaly:      true,
  criticalOnly: false,
}

const STORAGE_KEY = 'stratum_settings'

const SettingsContext = createContext<SettingsContextType | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [notifPrefs, setNotifPrefsState] = useState<NotificationPrefs>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? { ...DEFAULTS, ...JSON.parse(stored) } : DEFAULTS
    } catch {
      return DEFAULTS
    }
  })

  function setNotifPrefs(prefs: NotificationPrefs) {
    setNotifPrefsState(prefs)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }

  return (
    <SettingsContext.Provider value={{ notifPrefs, setNotifPrefs }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
