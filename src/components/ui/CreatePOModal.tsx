import { useState } from 'react'
import { X } from 'lucide-react'
import { useOrders } from '../../context/OrdersContext'
import { useToast } from '../../context/ToastContext'
import { inventoryData } from '../../data/mockData'
import type { Insight } from '../../lib/insights'
import type { Order } from '../../data/ordersData'

const WAREHOUSES = ['WH-A', 'WH-B', 'WH-C']

function parseSuggestedQty(action: string): number {
  const match = action.match(/[\d,]+/)
  return match ? parseInt(match[0].replace(/,/g, ''), 10) : 1000
}

function defaultEta(): string {
  const d = new Date()
  d.setDate(d.getDate() + 21)
  return d.toISOString().slice(0, 10)
}

interface Props {
  insight: Insight
  onClose: () => void
}

export default function CreatePOModal({ insight, onClose }: Props) {
  const { addOrder } = useOrders()
  const { addToast } = useToast()

  const item = inventoryData.find(i => i.sku === insight.sku)

  const [qty,       setQty]       = useState(String(parseSuggestedQty(insight.action)))
  const [warehouse, setWarehouse] = useState('WH-A')
  const [supplier,  setSupplier]  = useState('')
  const [eta,       setEta]       = useState(defaultEta)
  const [busy,      setBusy]      = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)

    const parsedQty = parseInt(qty.replace(/,/g, ''), 10) || 0
    const year = new Date().getFullYear().toString().slice(2)
    const suffix = String(Date.now()).slice(-4)

    const order: Order = {
      id:          `PO-${year}-${suffix}`,
      type:        'inbound',
      sku:         insight.sku,
      product:     item?.name ?? insight.title,
      quantity:    parsedQty,
      status:      'pending',
      origin:      supplier.trim() || 'Pending supplier',
      destination: warehouse,
      createdAt:   new Date().toISOString().slice(0, 10),
      eta,
      value:       Math.round(parsedQty * (item?.unitCost ?? 0)),
    }

    addOrder(order)
    addToast({
      type:    'success',
      title:   `Purchase order created — ${order.id}`,
      message: `${parsedQty.toLocaleString()} units · ${item?.name ?? insight.sku} → ${warehouse}`,
    })
    setBusy(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white border border-gray-200 w-full max-w-md p-7 shadow-lg">

        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
              New Purchase Order
            </p>
            <p className="text-xl font-light text-gray-900">{item?.name ?? insight.title}</p>
            <span className="font-mono text-xs text-gray-400">{insight.sku}</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-gray-600 transition-colors mt-1"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium tracking-widest uppercase text-gray-400 mb-1.5">
              Order Quantity
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={qty}
              onChange={e => setQty(e.target.value)}
              className="w-full border border-gray-200 px-3 py-2 text-sm text-gray-900 tabular-nums focus:outline-none focus:border-blue-600 transition-colors"
              required
            />
            {item && (
              <p className="text-xs text-gray-400 mt-1">
                {item.quantity.toLocaleString()} in stock · reorder at {item.reorderPoint.toLocaleString()}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium tracking-widest uppercase text-gray-400 mb-1.5">
              Destination Warehouse
            </label>
            <select
              value={warehouse}
              onChange={e => setWarehouse(e.target.value)}
              className="w-full border border-gray-200 px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:border-blue-600 transition-colors"
            >
              {WAREHOUSES.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium tracking-widest uppercase text-gray-400 mb-1.5">
              Supplier
            </label>
            <input
              type="text"
              value={supplier}
              onChange={e => setSupplier(e.target.value)}
              placeholder="e.g. Pfizer UK"
              className="w-full border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:border-blue-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium tracking-widest uppercase text-gray-400 mb-1.5">
              Expected Delivery
            </label>
            <input
              type="date"
              value={eta}
              onChange={e => setEta(e.target.value)}
              className="w-full border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-blue-600 transition-colors"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 bg-blue-600 text-white text-sm font-medium py-2.5 hover:bg-blue-700 transition-colors disabled:opacity-40"
            >
              {busy ? 'Creating...' : 'Create Purchase Order'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 text-sm text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
