import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import StatusBadge from '../components/ui/StatusBadge'
import SkuChart, { type SkuChartPoint } from '../components/charts/SkuChart'
import CreatePOModal from '../components/ui/CreatePOModal'
import { api, type SkuHistoryPoint } from '../lib/api'
import { inventoryData, type InventoryItem, type StockStatus } from '../data/mockData'
import { generateInsights, type Insight } from '../lib/insights'
import { useToast } from '../context/ToastContext'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function generateFallbackHistory(item: InventoryItem): SkuHistoryPoint[] {
  let seed = item.sku.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const values = Array.from({ length: 12 }, (_, i) =>
    i === 11 ? item.quantity : Math.max(0, Math.floor(item.quantity * (0.75 + rand() * 0.5)))
  )
  return MONTHS.map((month, i) => ({ month, quantity: values[i] }))
}

function daysUntil(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.floor((new Date(dateStr).getTime() - today.getTime()) / 86_400_000)
}

interface Forecast {
  avgMonthlyConsumption: number
  monthsUntilStockout:   number
  stockoutDate:          Date
}

function computeForecast(history: SkuHistoryPoint[]): Forecast | null {
  if (history.length < 3) return null
  const peak   = Math.max(...history.map(h => h.quantity))
  const peakIdx = history.findIndex(h => h.quantity === peak)
  const current = history[history.length - 1].quantity
  const monthsConsuming = history.length - 1 - peakIdx
  if (monthsConsuming <= 0) return null
  const avgMonthlyConsumption = (peak - current) / monthsConsuming
  if (avgMonthlyConsumption <= 0) return null
  const monthsUntilStockout = current / avgMonthlyConsumption
  const stockoutDate = new Date()
  stockoutDate.setDate(stockoutDate.getDate() + Math.round(monthsUntilStockout * 30.44))
  return { avgMonthlyConsumption: Math.round(avgMonthlyConsumption), monthsUntilStockout, stockoutDate }
}

function formatTimeUntil(months: number): string {
  if (months <= 0) return 'Now'
  if (months < 1)  return `${Math.round(months * 4.33)}w`
  if (months < 24) return `${months.toFixed(1)}mo`
  return '> 2yr'
}

function MetricBlock({ label, value, sub, highlight }: {
  label: string; value: string; sub?: string; highlight?: boolean
}) {
  return (
    <div className={`border bg-white p-6 ${highlight ? 'border-amber-200' : 'border-gray-200'}`}>
      <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-3">{label}</p>
      <p className={`text-2xl font-light tabular-nums ${highlight ? 'text-amber-600' : 'text-gray-900'}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-gray-400 mt-1.5">{sub}</p>}
    </div>
  )
}

export default function InventoryDetail() {
  const { sku } = useParams<{ sku: string }>()
  const { addToast } = useToast()

  const [item,    setItem]    = useState<InventoryItem | null>(null)
  const [history, setHistory] = useState<SkuHistoryPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [poInsight, setPoInsight] = useState<Insight | null>(null)

  useEffect(() => {
    if (!sku) return
    Promise.all([api.inventoryItem(sku), api.skuHistory(sku)])
      .then(([inv, hist]) => { setItem(inv); setHistory(hist) })
      .catch(() => {
        const fallback = inventoryData.find(i => i.sku === sku) ?? null
        setItem(fallback)
        if (fallback) setHistory(generateFallbackHistory(fallback))
      })
      .finally(() => setLoading(false))
  }, [sku])

  const forecast = useMemo(() => computeForecast(history), [history])

  const chartData = useMemo((): SkuChartPoint[] => {
    if (history.length === 0) return []
    if (!forecast) return history.map(h => ({ month: h.month, quantity: h.quantity }))

    const lastPoint = history[history.length - 1]
    const lastMonthIdx = MONTHS.indexOf(lastPoint.month.slice(0, 3))

    const projected = [1, 2, 3, 4].map(i => ({
      month:     MONTHS[(lastMonthIdx + i) % 12],
      projected: Math.max(0, Math.round(lastPoint.quantity - forecast.avgMonthlyConsumption * i)),
    }))

    const bridge: SkuChartPoint = {
      month:     lastPoint.month,
      quantity:  lastPoint.quantity,
      projected: lastPoint.quantity,
    }

    return [
      ...history.slice(0, -1).map(h => ({ month: h.month, quantity: h.quantity })),
      bridge,
      ...projected,
    ]
  }, [history, forecast])

  const allInsights = generateInsights()
  const skuInsights = sku
    ? [
        ...allInsights.reorder.filter(i => i.sku === sku),
        ...allInsights.expiry.filter(i => i.sku === sku),
        ...allInsights.anomaly.filter(i => i.sku === sku),
      ]
    : []

  const days = item ? daysUntil(item.expiry) : null

  if (loading) {
    return (
      <DashboardLayout title="Inventory">
        <div className="px-4 md:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-100 w-48 rounded" />
            <div className="h-8 bg-gray-100 w-80 rounded" />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
              {[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-gray-100" />)}
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!item) {
    return (
      <DashboardLayout title="Inventory">
        <div className="px-4 md:px-8 py-16 text-center">
          <p className="text-sm text-gray-400">SKU not found.</p>
          <Link to="/dashboard" className="text-xs text-blue-600 mt-3 inline-block">
            ← Back to dashboard
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Inventory">
      <div className="px-4 md:px-8 py-8 max-w-screen-xl space-y-6">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft size={12} />
          Back to inventory
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <span className="font-mono text-xs text-gray-400">{item.sku}</span>
              <span className="text-xs text-gray-300">·</span>
              <span className="text-xs text-gray-400">{item.category}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">{item.name}</h1>
          </div>
          <StatusBadge status={item.status as StockStatus} />
        </div>

        {/* Metrics — 5-col on large, 2-col on mobile */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricBlock
            label="Units in Stock"
            value={item.quantity.toLocaleString()}
            sub={`Reorder at ${item.reorderPoint.toLocaleString()}`}
          />
          <MetricBlock
            label="Reorder Point"
            value={item.reorderPoint.toLocaleString()}
            sub={item.quantity < item.reorderPoint ? 'Below threshold' : 'Threshold met'}
          />
          <MetricBlock
            label="Unit Cost"
            value={`$${item.unitCost.toFixed(2)}`}
            sub={`Total $${(item.quantity * item.unitCost).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          />
          <MetricBlock
            label="Days to Expiry"
            value={days !== null && days < 0 ? 'Expired' : days !== null ? `${days}d` : '—'}
            sub={item.expiry}
          />
          <MetricBlock
            label="Stockout Forecast"
            value={forecast ? formatTimeUntil(forecast.monthsUntilStockout) : '—'}
            sub={
              forecast
                ? `~${forecast.avgMonthlyConsumption.toLocaleString()} units/mo · est. ${
                    forecast.stockoutDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                  }`
                : 'Insufficient history'
            }
            highlight={!!forecast && forecast.monthsUntilStockout < 3}
          />
        </div>

        {/* Stock history + forecast chart */}
        <div className="bg-white border border-gray-200 p-7">
          <div className="mb-6">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
              Stock History
            </p>
            <p className="text-xl font-light text-gray-900">
              12-month movement{forecast ? ' + forecast' : ''}
            </p>
          </div>
          <SkuChart data={chartData} reorderPoint={item.reorderPoint} />
        </div>

        {/* Bottom two panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="bg-white border border-gray-200 p-7">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-5">
              Lot Details
            </p>
            <div className="space-y-3">
              {[
                ['Lot Number', item.lot],
                ['Location',   item.location],
                ['Expiry Date',item.expiry],
                ['Category',   item.category],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <span className="text-xs text-gray-400">{label}</span>
                  <span className="font-mono text-xs text-gray-700">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 p-7">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-5">
              AI Assessment
            </p>
            {skuInsights.length === 0 ? (
              <div className="flex items-center gap-2 py-3">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <p className="text-sm text-gray-500">No active alerts for this SKU.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {skuInsights.map(insight => (
                  <div key={insight.id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        insight.severity === 'critical' ? 'bg-red-500' :
                        insight.severity === 'warning'  ? 'bg-amber-400' : 'bg-blue-400'
                      }`} />
                      <span className={`text-[10px] font-semibold tracking-widest uppercase ${
                        insight.severity === 'critical' ? 'text-red-600' :
                        insight.severity === 'warning'  ? 'text-amber-600' : 'text-blue-600'
                      }`}>
                        {insight.severity}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{insight.detail}</p>
                    <button
                      onClick={() => {
                        if (insight.category === 'reorder') {
                          setPoInsight(insight)
                        } else {
                          addToast({
                            type:    insight.severity === 'critical' ? 'error' : insight.severity === 'warning' ? 'warning' : 'info',
                            title:   insight.action,
                            message: `${insight.title} · ${insight.sku}`,
                          })
                        }
                      }}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors mt-1.5"
                    >
                      {insight.category === 'reorder' ? 'Create PO →' : `${insight.action} →`}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {poInsight && (
        <CreatePOModal insight={poInsight} onClose={() => setPoInsight(null)} />
      )}
    </DashboardLayout>
  )
}
