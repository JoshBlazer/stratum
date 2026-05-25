import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import StatusBadge from '../components/ui/StatusBadge'
import SkuChart from '../components/charts/SkuChart'
import { api, type SkuHistoryPoint } from '../lib/api'
import { inventoryData, type InventoryItem, type StockStatus } from '../data/mockData'
import { generateInsights } from '../lib/insights'
import { useToast } from '../context/ToastContext'

function generateFallbackHistory(item: InventoryItem): SkuHistoryPoint[] {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
  let seed = item.sku.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const values = Array.from({ length: 12 }, (_, i) =>
    i === 11 ? item.quantity : Math.max(0, Math.floor(item.quantity * (0.75 + rand() * 0.5)))
  )
  return months.map((month, i) => ({ month, quantity: values[i] }))
}

function daysUntil(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.floor((new Date(dateStr).getTime() - today.getTime()) / 86_400_000)
}

function MetricBlock({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border border-gray-200 bg-white p-6">
      <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-3">{label}</p>
      <p className="text-2xl font-light tabular-nums text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1.5">{sub}</p>}
    </div>
  )
}

export default function InventoryDetail() {
  const { sku } = useParams<{ sku: string }>()
  const { addToast } = useToast()

  const [item, setItem]       = useState<InventoryItem | null>(null)
  const [history, setHistory] = useState<SkuHistoryPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sku) return
    Promise.all([api.inventoryItem(sku), api.skuHistory(sku)])
      .then(([inv, hist]) => {
        setItem(inv)
        setHistory(hist)
      })
      .catch(() => {
        const fallback = inventoryData.find(i => i.sku === sku) ?? null
        setItem(fallback)
        if (fallback) setHistory(generateFallbackHistory(fallback))
      })
      .finally(() => setLoading(false))
  }, [sku])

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
        <div className="px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-100 w-48 rounded" />
            <div className="h-8 bg-gray-100 w-80 rounded" />
            <div className="grid grid-cols-4 gap-4 mt-6">
              {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-100" />)}
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!item) {
    return (
      <DashboardLayout title="Inventory">
        <div className="px-8 py-16 text-center">
          <p className="text-sm text-gray-400">SKU not found.</p>
          <Link to="/dashboard" className="text-xs text-blue-600 mt-3 inline-block">← Back to dashboard</Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Inventory">
      <div className="px-8 py-8 max-w-screen-xl space-y-6">

        {/* Back */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft size={12} />
          Back to inventory
        </Link>

        {/* Product header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <span className="font-mono text-xs text-gray-400">{item.sku}</span>
              <span className="text-xs text-gray-300">·</span>
              <span className="text-xs text-gray-400">{item.category}</span>
            </div>
            <h1 className="text-3xl font-light text-gray-900 tracking-tight">{item.name}</h1>
          </div>
          <StatusBadge status={item.status as StockStatus} />
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-4">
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
            sub={`Total value: $${(item.quantity * item.unitCost).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          />
          <MetricBlock
            label="Days to Expiry"
            value={days !== null && days < 0 ? 'Expired' : days !== null ? `${days}d` : '—'}
            sub={item.expiry}
          />
        </div>

        {/* Stock history chart */}
        <div className="bg-white border border-gray-200 p-7">
          <div className="mb-6">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
              Stock History
            </p>
            <p className="text-xl font-light text-gray-900">12-month unit movement</p>
          </div>
          <SkuChart data={history} reorderPoint={item.reorderPoint} />
        </div>

        {/* Bottom two panels */}
        <div className="grid grid-cols-2 gap-4">

          {/* Lot details */}
          <div className="bg-white border border-gray-200 p-7">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-5">
              Lot Details
            </p>
            <div className="space-y-3">
              {[
                ['Lot Number', item.lot],
                ['Location', item.location],
                ['Expiry Date', item.expiry],
                ['Category', item.category],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                  <span className="text-xs text-gray-400">{label}</span>
                  <span className="font-mono text-xs text-gray-700">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Assessment */}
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
                      onClick={() => addToast({
                        type: insight.severity === 'critical' ? 'error' : insight.severity === 'warning' ? 'warning' : 'info',
                        title: insight.action,
                        message: `${insight.title} · ${insight.sku}`,
                      })}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors mt-1.5"
                    >
                      {insight.action} →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </DashboardLayout>
  )
}
