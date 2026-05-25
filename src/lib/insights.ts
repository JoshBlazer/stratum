import { inventoryData, type InventoryItem } from '../data/mockData'

export type InsightSeverity = 'critical' | 'warning' | 'info'
export type InsightCategory = 'reorder' | 'expiry' | 'anomaly'

export interface Insight {
  id: string
  category: InsightCategory
  severity: InsightSeverity
  title: string
  sku: string
  detail: string
  action: string
}

function reorderInsights(): Insight[] {
  return inventoryData
    .filter(item => item.quantity < item.reorderPoint)
    .map(item => {
      const deficit = item.reorderPoint - item.quantity
      const ratio = deficit / item.reorderPoint
      const suggestedOrder = Math.ceil(item.reorderPoint * 2 - item.quantity)
      return {
        id: `reorder-${item.sku}`,
        category: 'reorder' as const,
        severity: ratio > 0.5 ? 'critical' : 'warning' as InsightSeverity,
        title: item.name,
        sku: item.sku,
        detail: `${item.quantity.toLocaleString()} units in stock — ${deficit.toLocaleString()} below reorder threshold of ${item.reorderPoint.toLocaleString()}`,
        action: `Order ${suggestedOrder.toLocaleString()} units`,
      }
    })
    .sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1))
}

function expiryInsights(): Insight[] {
  const today = new Date()
  return inventoryData
    .map(item => {
      const expDate = new Date(item.expiry)
      const daysLeft = Math.floor((expDate.getTime() - today.getTime()) / 86_400_000)
      return { item, daysLeft }
    })
    .filter(({ daysLeft }) => daysLeft < 90)
    .map(({ item, daysLeft }) => ({
      id: `expiry-${item.sku}`,
      category: 'expiry' as const,
      severity: (daysLeft < 30 ? 'critical' : daysLeft < 60 ? 'warning' : 'info') as InsightSeverity,
      title: item.name,
      sku: item.sku,
      detail:
        daysLeft < 0
          ? `Lot ${item.lot} expired ${Math.abs(daysLeft)} days ago — ${item.quantity.toLocaleString()} units at risk`
          : `Lot ${item.lot} expires in ${daysLeft} days — ${item.quantity.toLocaleString()} units`,
      action: daysLeft < 0 ? 'Quarantine batch' : 'Prioritise dispatch',
    }))
    .sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 }
      return order[a.severity] - order[b.severity]
    })
}

function anomalyInsights(): Insight[] {
  const quantities = inventoryData.map(d => d.quantity)
  const mean = quantities.reduce((a, b) => a + b, 0) / quantities.length
  const variance = quantities.reduce((sum, q) => sum + (q - mean) ** 2, 0) / quantities.length
  const stddev = Math.sqrt(variance)

  return inventoryData
    .map(item => ({ item, z: (item.quantity - mean) / stddev }))
    .filter(({ z }) => z < -1.2)
    .map(({ item, z }) => ({
      id: `anomaly-${item.sku}`,
      category: 'anomaly' as const,
      severity: (z < -2 ? 'critical' : 'warning') as InsightSeverity,
      title: item.name,
      sku: item.sku,
      detail: `Stock is ${Math.abs(z).toFixed(1)}σ below portfolio mean — potential supply disruption signal`,
      action: 'Review supply chain',
    }))
    .sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1))
}

export function generateInsights(): Record<InsightCategory, Insight[]> {
  return {
    reorder: reorderInsights(),
    expiry: expiryInsights(),
    anomaly: anomalyInsights(),
  }
}
