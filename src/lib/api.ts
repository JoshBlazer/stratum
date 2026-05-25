import type { InventoryItem } from '../data/mockData'
import type { Order } from '../data/ordersData'
import type { InsightCategory, Insight } from './insights'

export interface KPIData {
  totalSkus: number
  totalUnits: string
  lowStockAlerts: number
  expiringIn30Days: number
  fillRate: string
}

export interface StockPoint {
  month: string
  paracetamol: number
  amoxicillin: number
  metformin: number
  atorvastatin: number
}

export type InsightsData = Record<InsightCategory, Insight[]>

const BASE      = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const TOKEN_KEY = 'stratum_token'

async function get<T>(path: string): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY)
  const headers: Record<string, string> = {}
  if (token && token !== 'demo') {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${BASE}${path}`, { headers })

  if (res.status === 401) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('stratum_user')
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }

  if (!res.ok) throw new Error(`API ${res.status}`)
  return res.json() as Promise<T>
}

export interface SkuHistoryPoint {
  month: string
  quantity: number
}

export interface CategoryStat {
  category: string
  units:    number
  skus:     number
  value:    number
}

export interface WarehouseStat {
  warehouse: string
  units:     number
  skus:      number
  value:     number
}

export interface AnalyticsSummary {
  totalValue:  number
  categories:  number
  avgPerSku:   number
  valueAtRisk: number
}

export interface OrderSummary {
  active:        number
  inTransit:     number
  pending:       number
  pipelineValue: number
}

export const api = {
  inventory:        (): Promise<InventoryItem[]>          => get('/api/inventory'),
  inventoryItem:    (sku: string): Promise<InventoryItem> => get(`/api/inventory/${sku}`),
  skuHistory:       (sku: string): Promise<SkuHistoryPoint[]> => get(`/api/inventory/${sku}/history`),
  kpis:             (): Promise<KPIData>                  => get('/api/analytics/kpis'),
  stockMovement:    (): Promise<StockPoint[]>             => get('/api/analytics/stock-movement'),
  insights:         (): Promise<InsightsData>             => get('/api/insights'),
  orders:           (): Promise<Order[]>                  => get('/api/orders'),
  ordersSummary:    (): Promise<OrderSummary>             => get('/api/orders/summary'),
  categories:       (): Promise<CategoryStat[]>           => get('/api/analytics/categories'),
  warehouses:       (): Promise<WarehouseStat[]>          => get('/api/analytics/warehouses'),
  analyticsSummary: (): Promise<AnalyticsSummary>         => get('/api/analytics/summary'),
}
