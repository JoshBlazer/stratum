import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import KPICard from '../components/ui/KPICard'
import StockChart from '../components/charts/StockChart'
import InventoryTable from '../components/tables/InventoryTable'
import InsightsPanel from '../components/insights/InsightsPanel'
import { api, type KPIData, type StockPoint, type InsightsData } from '../lib/api'
import { inventoryData, chartData as mockChartData, kpiData as mockKpiData } from '../data/mockData'
import { generateInsights } from '../lib/insights'
import { useSettings } from '../context/SettingsContext'
import { useRealtimeInventory, type DeltaMessage } from '../hooks/useRealtimeInventory'
import type { InventoryItem } from '../data/mockData'

const periods = ['3M', '6M', '1Y'] as const

const mockInsights: InsightsData = generateInsights()
const mockKpis: KPIData = {
  totalSkus:        mockKpiData.totalSkus,
  totalUnits:       mockKpiData.totalUnits,
  lowStockAlerts:   mockKpiData.lowStockAlerts,
  expiringIn30Days: mockKpiData.expiringIn30Days,
  fillRate:         mockKpiData.fillRate,
}

function recomputeStatus(qty: number, reorderPoint: number, expiry: string): InventoryItem['status'] {
  const today = new Date()
  if (new Date(expiry) < today) return 'Expired'
  if (qty < reorderPoint * 0.5) return 'Critical'
  if (qty < reorderPoint)       return 'Low Stock'
  return 'In Stock'
}

export default function Dashboard() {
  const [period,      setPeriod]      = useState<'3M' | '6M' | '1Y'>('1Y')
  const [usingApi,    setUsingApi]    = useState(false)
  const [inventory,   setInventory]   = useState<InventoryItem[]>(inventoryData)
  const [kpis,        setKpis]        = useState<KPIData>(mockKpis)
  const [chartData,   setChartData]   = useState<StockPoint[]>(mockChartData)
  const [insights,    setInsights]    = useState<InsightsData>(mockInsights)
  const [flashedSkus, setFlashedSkus] = useState<Set<string>>(new Set())
  const [baseLowStock, setBaseLowStock] = useState<number | null>(null)

  const flashTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())
  const { notifPrefs } = useSettings()

  useEffect(() => {
    const timers = flashTimers.current
    return () => { timers.forEach(clearTimeout) }
  }, [])

  useEffect(() => {
    Promise.all([
      api.inventory(),
      api.kpis(),
      api.stockMovement(),
      api.insights(),
    ])
      .then(([inv, kpi, chart, ins]) => {
        setInventory(inv)
        setKpis(kpi)
        setChartData(chart)
        setInsights(ins)
        setBaseLowStock(kpi.lowStockAlerts)
        setUsingApi(true)
      })
      .catch(() => {
        setBaseLowStock(mockKpiData.lowStockAlerts)
      })
  }, [])

  const handleDelta = useCallback((msg: DeltaMessage) => {
    setInventory(prev => {
      const next = prev.map(item => {
        if (item.sku !== msg.sku) return item
        const qty = Math.max(0, item.quantity + msg.delta)
        return { ...item, quantity: qty, status: recomputeStatus(qty, item.reorderPoint, item.expiry) }
      })
      setKpis(k => ({ ...k, lowStockAlerts: next.filter(i => i.quantity < i.reorderPoint).length }))
      return next
    })

    setFlashedSkus(prev => new Set([...prev, msg.sku]))
    clearTimeout(flashTimers.current.get(msg.sku))
    flashTimers.current.set(msg.sku, setTimeout(() => {
      setFlashedSkus(prev => {
        const next = new Set(prev)
        next.delete(msg.sku)
        return next
      })
    }, 1500))
  }, [])

  useRealtimeInventory(handleDelta)

  const displayInsights = useMemo<InsightsData>(() => {
    if (!notifPrefs.criticalOnly) return insights
    return {
      reorder: insights.reorder.filter(i => i.severity === 'critical'),
      expiry:  insights.expiry.filter(i => i.severity === 'critical'),
      anomaly: insights.anomaly.filter(i => i.severity === 'critical'),
    }
  }, [insights, notifPrefs.criticalOnly])

  const lowStockDelta = baseLowStock !== null ? kpis.lowStockAlerts - baseLowStock : null

  const chartSlice = useMemo(() => {
    if (period === '3M') return chartData.slice(-3)
    if (period === '6M') return chartData.slice(-6)
    return chartData
  }, [chartData, period])

  return (
    <DashboardLayout>
      <div className="px-4 md:px-8 py-8 space-y-6 max-w-screen-xl">

        <div className="flex justify-end">
          <span className={`flex items-center gap-1.5 text-xs ${usingApi ? 'text-emerald-500' : 'text-gray-300'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${usingApi ? 'bg-emerald-500' : 'bg-gray-300'}`} />
            {usingApi ? 'Live — connected to API' : 'Demo data'}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard
            label="Total SKUs"
            value={kpis.totalSkus}
            subtext="Across 3 warehouses"
          />
          <KPICard
            label="Units in Stock"
            value={kpis.totalUnits}
            subtext="Updated just now"
          />
          <KPICard
            label="Low Stock Alerts"
            value={kpis.lowStockAlerts}
            subtext="Requires attention"
            alert
            change={lowStockDelta !== null && lowStockDelta !== 0 ? {
              delta: lowStockDelta,
              label: 'this session',
              invert: true,
            } : undefined}
          />
          <KPICard
            label="Expiring ≤ 30 Days"
            value={kpis.expiringIn30Days}
            subtext="Check expiry alerts"
          />
        </div>

        <InsightsPanel insights={displayInsights} />

        <div className="bg-white border border-gray-200 p-7">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
                Stock Movement
              </p>
              <p className="text-xl font-light text-gray-900">Unit levels over time</p>
            </div>
            <div className="flex">
              {periods.map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`text-xs px-4 py-1.5 border-t border-b border-r first:border-l transition-colors ${
                    period === p
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-gray-200 text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <StockChart data={chartSlice} />
        </div>

        <div className="bg-white border border-gray-200 p-7">
          <div className="mb-7">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
              Inventory
            </p>
            <p className="text-xl font-light text-gray-900">All SKUs and batch status</p>
          </div>
          <InventoryTable data={inventory} flashedSkus={flashedSkus} />
        </div>

      </div>
    </DashboardLayout>
  )
}
