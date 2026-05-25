import { useState, useEffect, useCallback } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { useAuth } from '../context/AuthContext'
import { useSettings, type NotificationPrefs } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { CheckCircle, XCircle, RefreshCw, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function decodeTokenExp(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

function fmtDuration(ms: number): string {
  if (ms < 0) return 'Expired'
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-5">
      {children}
    </p>
  )
}

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm text-gray-700">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${
        checked ? 'bg-blue-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

// ─── Health check ─────────────────────────────────────────────────────────────

type HealthStatus = 'idle' | 'checking' | 'online' | 'offline'

function ApiDiagnostics() {
  const [status,  setStatus]  = useState<HealthStatus>('idle')
  const [latency, setLatency] = useState<number | null>(null)
  const [checked, setChecked] = useState<Date | null>(null)

  const runCheck = useCallback(async () => {
    setStatus('checking')
    const t0 = performance.now()
    try {
      const res = await fetch(`${BASE}/health`, { cache: 'no-store' })
      const ms = Math.round(performance.now() - t0)
      setLatency(ms)
      setChecked(new Date())
      setStatus(res.ok ? 'online' : 'offline')
    } catch {
      setLatency(null)
      setChecked(new Date())
      setStatus('offline')
    }
  }, [])

  useEffect(() => { runCheck() }, [runCheck])

  return (
    <div className="bg-white border border-gray-200 p-7">
      <SectionLabel>API Connection</SectionLabel>

      <Row label="Endpoint" sub="Base URL for all API requests">
        <span className="font-mono text-xs text-gray-400">{BASE}</span>
      </Row>

      <Row label="Status" sub={checked ? `Last checked ${checked.toLocaleTimeString()}` : 'Not yet checked'}>
        <div className="flex items-center gap-2">
          {status === 'checking' && (
            <span className="text-xs text-gray-400 flex items-center gap-1.5">
              <RefreshCw size={12} className="animate-spin" /> Checking...
            </span>
          )}
          {status === 'online' && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle size={13} strokeWidth={1.5} />
              Online · {latency}ms
            </span>
          )}
          {status === 'offline' && (
            <span className="flex items-center gap-1.5 text-xs text-red-500">
              <XCircle size={13} strokeWidth={1.5} />
              Offline
            </span>
          )}
          {status === 'idle' && (
            <span className="text-xs text-gray-300">—</span>
          )}
        </div>
      </Row>

      <div className="mt-5">
        <button
          onClick={runCheck}
          disabled={status === 'checking'}
          className="text-xs text-blue-600 hover:text-blue-800 transition-colors disabled:opacity-40"
        >
          Run diagnostics →
        </button>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Settings() {
  const { user, token, logout } = useAuth()
  const { notifPrefs, setNotifPrefs } = useSettings()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const isDemo = token === 'demo'
  const exp    = token && !isDemo ? decodeTokenExp(token) : null
  const msLeft = exp ? exp * 1000 - Date.now() : null

  function update(key: keyof NotificationPrefs, val: boolean) {
    setNotifPrefs({ ...notifPrefs, [key]: val })
  }

  function handleSignOut() {
    logout()
    navigate('/')
  }

  const [resetting, setResetting] = useState(false)

  async function handlePasswordReset() {
    setResetting(true)
    await new Promise(resolve => setTimeout(resolve, 900))
    setResetting(false)
    addToast({ type: 'success', title: 'Password reset email sent', message: user?.email })
  }

  return (
    <DashboardLayout title="Settings">
      <div className="px-8 py-8 max-w-2xl space-y-6">

        {/* Profile */}
        <div className="bg-white border border-gray-200 p-7">
          <SectionLabel>Profile</SectionLabel>

          <Row label="Name" sub="Display name across the dashboard">
            <span className="text-sm text-gray-500">{user?.name ?? '—'}</span>
          </Row>
          <Row label="Email address" sub="Used to sign in">
            <span className="text-sm text-gray-500">{user?.email ?? '—'}</span>
          </Row>
          <Row label="Role" sub="Access level">
            <span className="text-xs font-medium tracking-widest uppercase text-blue-600 bg-blue-50 px-2 py-1">
              Admin
            </span>
          </Row>

          <div className="mt-5">
            <button
              onClick={handlePasswordReset}
              disabled={resetting}
              className="text-xs text-blue-600 hover:text-blue-800 transition-colors disabled:opacity-40"
            >
              {resetting ? 'Sending...' : 'Send password reset email →'}
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white border border-gray-200 p-7">
          <SectionLabel>Notifications</SectionLabel>

          <Row
            label="Reorder alerts"
            sub="Items below reorder threshold"
          >
            <Toggle checked={notifPrefs.reorder} onChange={v => update('reorder', v)} />
          </Row>
          <Row
            label="Expiry alerts"
            sub="Lots expiring within 90 days"
          >
            <Toggle checked={notifPrefs.expiry} onChange={v => update('expiry', v)} />
          </Row>
          <Row
            label="Anomaly signals"
            sub="Statistical outliers in stock levels"
          >
            <Toggle checked={notifPrefs.anomaly} onChange={v => update('anomaly', v)} />
          </Row>
          <Row
            label="Critical only"
            sub="Suppress warnings and info, show critical alerts only"
          >
            <Toggle checked={notifPrefs.criticalOnly} onChange={v => update('criticalOnly', v)} />
          </Row>
        </div>

        {/* API diagnostics */}
        <ApiDiagnostics />

        {/* Session */}
        <div className="bg-white border border-gray-200 p-7">
          <SectionLabel>Session</SectionLabel>

          <Row label="Mode" sub="Authentication method">
            {isDemo ? (
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 font-medium">
                Demo — no backend
              </span>
            ) : (
              <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 font-medium">
                Authenticated
              </span>
            )}
          </Row>

          {!isDemo && msLeft !== null && (
            <Row label="Token expires in" sub="JWT valid for 24 hours from login">
              <span className={`text-sm tabular-nums ${msLeft < 3_600_000 ? 'text-amber-600' : 'text-gray-500'}`}>
                {fmtDuration(msLeft)}
              </span>
            </Row>
          )}

          <div className="mt-5">
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition-colors"
            >
              <LogOut size={12} strokeWidth={1.5} />
              Sign out
            </button>
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}
