import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingCart, TrendingUp, AlertTriangle, Search, Settings } from 'lucide-react'
import { useCommandPalette } from '../../context/CommandPaletteContext'
import { inventoryData } from '../../data/mockData'
import { generateInsights } from '../../lib/insights'

// ─── Command definitions ──────────────────────────────────────────────────────

interface Command {
  id:      string
  label:   string
  sub?:    string
  group:   string
  icon:    React.ReactNode
  onSelect: (navigate: ReturnType<typeof useNavigate>) => void
}

const NAV_COMMANDS: Command[] = [
  {
    id: 'nav-overview',
    label: 'Overview',
    group: 'Navigate',
    icon: <LayoutDashboard size={13} strokeWidth={1.5} />,
    onSelect: nav => nav('/dashboard'),
  },
  {
    id: 'nav-orders',
    label: 'Orders',
    group: 'Navigate',
    icon: <ShoppingCart size={13} strokeWidth={1.5} />,
    onSelect: nav => nav('/dashboard/orders'),
  },
  {
    id: 'nav-analytics',
    label: 'Analytics',
    group: 'Navigate',
    icon: <TrendingUp size={13} strokeWidth={1.5} />,
    onSelect: nav => nav('/dashboard/analytics'),
  },
  {
    id: 'nav-settings',
    label: 'Settings',
    group: 'Navigate',
    icon: <Settings size={13} strokeWidth={1.5} />,
    onSelect: nav => nav('/dashboard/settings'),
  },
]

const insights = generateInsights()
const criticalInsights = [
  ...insights.reorder,
  ...insights.expiry,
  ...insights.anomaly,
].filter(i => i.severity === 'critical')

const ALERT_COMMANDS: Command[] = criticalInsights.map(insight => ({
  id: `alert-${insight.id}`,
  label: insight.title,
  sub: insight.detail,
  group: 'Critical Alerts',
  icon: <AlertTriangle size={13} strokeWidth={1.5} className="text-red-500" />,
  onSelect: nav => nav(`/dashboard/inventory/${insight.sku}`),
}))

const SKU_COMMANDS: Command[] = inventoryData.map(item => ({
  id: `sku-${item.sku}`,
  label: item.name,
  sub: `${item.sku} · ${item.location} · ${item.quantity.toLocaleString()} units`,
  group: 'Inventory',
  icon: <Package size={13} strokeWidth={1.5} />,
  onSelect: nav => nav(`/dashboard/inventory/${item.sku}`),
}))

const ALL_COMMANDS = [...NAV_COMMANDS, ...ALERT_COMMANDS, ...SKU_COMMANDS]

// ─── Component ────────────────────────────────────────────────────────────────

export default function CommandPalette() {
  const { isOpen, close } = useCommandPalette()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return ALL_COMMANDS
    return ALL_COMMANDS.filter(cmd =>
      cmd.label.toLowerCase().includes(q) ||
      cmd.sub?.toLowerCase().includes(q) ||
      cmd.group.toLowerCase().includes(q)
    )
  }, [query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [isOpen])

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${activeIndex}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(i => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[activeIndex]) {
        filtered[activeIndex].onSelect(navigate)
        close()
      }
    }
  }

  if (!isOpen) return null

  // Group the filtered results
  const groups = filtered.reduce<Record<string, Command[]>>((acc, cmd) => {
    ;(acc[cmd.group] ??= []).push(cmd)
    return acc
  }, {})

  let globalIndex = 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      onClick={close}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gray-900/20 backdrop-blur-[2px]" />

      {/* Palette */}
      <div
        className="relative w-[560px] bg-white border border-gray-200 shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 border-b border-gray-100">
          <Search size={14} strokeWidth={1.5} className="text-gray-300 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, SKUs, alerts..."
            className="flex-1 py-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none bg-transparent"
          />
          <kbd className="hidden sm:flex items-center gap-1 text-[10px] text-gray-300 bg-gray-50 border border-gray-200 px-1.5 py-0.5">
            esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[360px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-gray-400">No results for "{query}"</p>
            </div>
          ) : (
            Object.entries(groups).map(([group, cmds]) => (
              <div key={group}>
                <div className="px-4 pt-3 pb-1">
                  <span className="text-[10px] font-medium tracking-widest uppercase text-gray-300">
                    {group}
                  </span>
                </div>
                {cmds.map(cmd => {
                  const idx = globalIndex++
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={cmd.id}
                      data-index={idx}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-blue-50' : 'hover:bg-gray-50'
                      }`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => { cmd.onSelect(navigate); close() }}
                    >
                      <span className={`flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>
                        {cmd.icon}
                      </span>
                      <div className="min-w-0">
                        <span className={`text-sm ${isActive ? 'text-blue-700 font-medium' : 'text-gray-700'}`}>
                          {cmd.label}
                        </span>
                        {cmd.sub && (
                          <p className="text-xs text-gray-400 truncate mt-0.5">{cmd.sub}</p>
                        )}
                      </div>
                      {isActive && (
                        <kbd className="ml-auto flex-shrink-0 text-[10px] text-blue-400 bg-blue-50 border border-blue-100 px-1.5 py-0.5">
                          enter
                        </kbd>
                      )}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-4 py-2 flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-[10px] text-gray-300">
            <kbd className="bg-gray-50 border border-gray-200 px-1 py-0.5">↑↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-gray-300">
            <kbd className="bg-gray-50 border border-gray-200 px-1 py-0.5">↵</kbd>
            open
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-gray-300">
            <kbd className="bg-gray-50 border border-gray-200 px-1 py-0.5">esc</kbd>
            close
          </span>
          <span className="ml-auto text-[10px] text-gray-200">
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
