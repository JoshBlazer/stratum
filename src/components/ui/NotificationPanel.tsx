import { useState, useRef, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { generateInsights } from '../../lib/insights'
import { useSettings } from '../../context/SettingsContext'
import type { Insight } from '../../lib/insights'

const severityDot: Record<Insight['severity'], string> = {
  critical: 'bg-red-500',
  warning:  'bg-amber-400',
  info:     'bg-blue-400',
}

const allInsights = generateInsights()

export default function NotificationPanel() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { notifPrefs } = useSettings()
  const navigate = useNavigate()

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const filtered = [
    ...(notifPrefs.reorder ? allInsights.reorder : []),
    ...(notifPrefs.expiry  ? allInsights.expiry  : []),
    ...(notifPrefs.anomaly ? allInsights.anomaly  : []),
  ].filter(i =>
    notifPrefs.criticalOnly ? i.severity === 'critical' : i.severity !== 'info'
  )

  const criticalCount = filtered.filter(i => i.severity === 'critical').length

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="relative p-1.5 text-gray-400 hover:text-gray-700 transition-colors"
      >
        <Bell size={16} strokeWidth={1.5} />
        {filtered.length > 0 && (
          <span className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
            criticalCount > 0 ? 'bg-red-500' : 'bg-amber-400'
          }`}>
            <span className="text-[8px] text-white font-semibold leading-none">
              {filtered.length > 9 ? '9+' : filtered.length}
            </span>
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 shadow-lg z-40">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400">
              {notifPrefs.criticalOnly ? 'Critical Alerts' : 'Alerts'}
            </p>
            <span className="text-xs text-gray-300">{filtered.length} items</span>
          </div>

          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-xs text-gray-400">No alerts.</p>
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
              {filtered.map(insight => (
                <button
                  key={insight.id}
                  onClick={() => {
                    navigate(`/dashboard/inventory/${insight.sku}`)
                    setOpen(false)
                  }}
                  className="w-full px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${severityDot[insight.severity]}`} />
                  <div className="min-w-0">
                    <p className="text-sm text-gray-900 font-medium truncate">{insight.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed line-clamp-2">
                      {insight.detail}
                    </p>
                    <span className="font-mono text-[10px] text-gray-300 mt-0.5 block">{insight.sku}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="px-4 py-2.5 border-t border-gray-100">
            <p className="text-[10px] text-gray-300 text-center">
              Generated from live inventory analysis
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
