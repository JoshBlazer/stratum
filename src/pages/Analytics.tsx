import { useState, useEffect, useMemo } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import KPICard from '../components/ui/KPICard'
import StockChart from '../components/charts/StockChart'
import CategoryChart from '../components/charts/CategoryChart'
import WarehouseChart from '../components/charts/WarehouseChart'
import { api, type CategoryStat, type WarehouseStat, type AnalyticsSummary, type StockPoint } from '../lib/api'
import { inventoryData } from '../data/mockData'
import { chartData as mockChartData } from '../data/mockData'

// ─── Local derivation (fallback) ─────────────────────────────────────────────

function deriveCategories(data: typeof inventoryData): CategoryStat[] {
  const map = new Map<string, CategoryStat>()
  for (const item of data) {
    const c = map.get(item.category) ?? { category: item.category, units: 0, skus: 0, value: 0 }
    c.units += item.quantity
    c.skus  += 1
    c.value += item.quantity * item.unitCost
    map.set(item.category, c)
  }
  return [...map.values()].sort((a, b) => b.units - a.units)
}

function deriveWarehouses(data: typeof inventoryData): WarehouseStat[] {
  return ['WH-A', 'WH-B', 'WH-C'].map(wh => {
    const subset = data.filter(i => i.location.startsWith(wh))
    return {
      warehouse: wh,
      units: subset.reduce((s, i) => s + i.quantity, 0),
      skus:  subset.length,
      value: subset.reduce((s, i) => s + i.quantity * i.unitCost, 0),
    }
  })
}

function deriveSummary(data: typeof inventoryData): AnalyticsSummary {
  const totalUnits = data.reduce((s, i) => s + i.quantity, 0)
  const totalValue = data.reduce((s, i) => s + i.quantity * i.unitCost, 0)
  return {
    totalValue:  Math.round(totalValue),
    categories:  new Set(data.map(i => i.category)).size,
    avgPerSku:   Math.round(totalUnits / data.length),
    valueAtRisk: Math.round(
      data.filter(i => i.status === 'Critical' || i.status === 'Expired')
          .reduce((s, i) => s + i.quantity * i.unitCost, 0)
    ),
  }
}

const statusConfig: { status: string; color: string; bg: string }[] = [
  { status: 'In Stock',  color: 'bg-emerald-500', bg: 'bg-emerald-50' },
  { status: 'Low Stock', color: 'bg-amber-400',   bg: 'bg-amber-50'  },
  { status: 'Critical',  color: 'bg-red-500',     bg: 'bg-red-50'    },
  { status: 'Expired',   color: 'bg-gray-300',    bg: 'bg-gray-50'   },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Analytics() {
  const [categories, setCategories] = useState<CategoryStat[]>(deriveCategories(inventoryData))
  const [warehouses, setWarehouses] = useState<WarehouseStat[]>(deriveWarehouses(inventoryData))
  const [summary,    setSummary]    = useState<AnalyticsSummary>(deriveSummary(inventoryData))
  const [chartData,  setChartData]  = useState<StockPoint[]>(mockChartData)

  useEffect(() => {
    Promise.all([
      api.categories(),
      api.warehouses(),
      api.analyticsSummary(),
      api.stockMovement(),
    ])
      .then(([cat, wh, sum, chart]) => {
        setCategories(cat)
        setWarehouses(wh)
        setSummary(sum)
        setChartData(chart)
      })
      .catch(() => { /* stay on derived data */ })
  }, [])

  const statusCounts = useMemo(() =>
    statusConfig.map(s => ({
      ...s,
      count: inventoryData.filter(i => i.status === s.status).length,
    })), [])
  const total = inventoryData.length

  return (
    <DashboardLayout title="Analytics">
      <div className="px-4 md:px-8 py-8 max-w-screen-xl space-y-6">

        {/* KPI row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard
            label="Total Inventory Value"
            value={`$${summary.totalValue.toLocaleString()}`}
            subtext="All SKUs combined"
          />
          <KPICard
            label="Product Categories"
            value={summary.categories}
            subtext="Distinct therapeutic areas"
          />
          <KPICard
            label="Avg Units per SKU"
            value={summary.avgPerSku.toLocaleString()}
            subtext="Across active inventory"
          />
          <KPICard
            label="Value at Risk"
            value={`$${summary.valueAtRisk.toLocaleString()}`}
            subtext="Critical and expired lots"
            alert
          />
        </div>

        {/* Category + Status row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

          {/* Category distribution */}
          <div className="lg:col-span-7 bg-white border border-gray-200 p-7">
            <div className="mb-6">
              <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
                Category Distribution
              </p>
              <p className="text-xl font-light text-gray-900">Units by therapeutic area</p>
            </div>
            <CategoryChart data={categories} />
          </div>

          {/* Inventory status */}
          <div className="lg:col-span-5 bg-white border border-gray-200 p-7">
            <div className="mb-6">
              <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
                Inventory Status
              </p>
              <p className="text-xl font-light text-gray-900">Stock condition breakdown</p>
            </div>

            <div className="space-y-5">
              {statusCounts.map(({ status, color, count }) => {
                const pct = Math.round((count / total) * 100)
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-2 text-sm text-gray-700">
                        <span className={`w-2 h-2 rounded-full ${color}`} />
                        {status}
                      </span>
                      <span className="tabular-nums text-xs text-gray-400">
                        {count} SKU{count !== 1 ? 's' : ''} · {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-100 w-full">
                      <div
                        className={`h-full transition-all ${color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Category table */}
            <div className="mt-8 border-t border-gray-100 pt-6">
              <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-4">
                By category
              </p>
              <div className="space-y-2">
                {categories.slice(0, 5).map(c => (
                  <div key={c.category} className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">{c.category}</span>
                    <span className="tabular-nums text-xs text-gray-400">
                      {c.units.toLocaleString()} u · {c.skus} SKU{c.skus !== 1 ? 's' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Warehouse utilization */}
        <div className="bg-white border border-gray-200 p-7">
          <div className="flex items-start justify-between mb-7">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
                Warehouse Utilization
              </p>
              <p className="text-xl font-light text-gray-900">Unit volume by location</p>
            </div>
            <div className="grid grid-cols-3 gap-8 text-right">
              {warehouses.map(w => (
                <div key={w.warehouse}>
                  <p className="text-lg font-light tabular-nums text-gray-900">
                    {w.units.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">{w.warehouse} · {w.skus} SKUs</p>
                </div>
              ))}
            </div>
          </div>
          <WarehouseChart data={warehouses} />
        </div>

        {/* Stock movement */}
        <div className="bg-white border border-gray-200 p-7">
          <div className="mb-7">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
              Stock Movement
            </p>
            <p className="text-xl font-light text-gray-900">12-month unit trend</p>
          </div>
          <StockChart data={chartData} />
        </div>

      </div>
    </DashboardLayout>
  )
}
