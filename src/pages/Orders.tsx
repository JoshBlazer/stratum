import { Fragment, useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import { api, type OrderSummary } from '../lib/api'
import { type Order, type OrderStatus, type OrderType } from '../data/ordersData'
import { useOrders } from '../context/OrdersContext'
import { ArrowRight } from 'lucide-react'

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_STEPS: OrderStatus[] = ['pending', 'processing', 'in_transit', 'completed']

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending:    'Pending',
  processing: 'Processing',
  in_transit: 'In Transit',
  completed:  'Completed',
  cancelled:  'Cancelled',
}

const STATUS_DOT: Record<OrderStatus, string> = {
  pending:    'bg-gray-300',
  processing: 'bg-blue-500',
  in_transit: 'bg-amber-400',
  completed:  'bg-emerald-500',
  cancelled:  'bg-red-400',
}

const STATUS_TEXT: Record<OrderStatus, string> = {
  pending:    'text-gray-500',
  processing: 'text-blue-600',
  in_transit: 'text-amber-600',
  completed:  'text-emerald-600',
  cancelled:  'text-red-500',
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function TypeBadge({ type }: { type: OrderType }) {
  return (
    <span className={`text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 ${
      type === 'inbound'
        ? 'bg-blue-50 text-blue-600'
        : 'bg-slate-100 text-slate-500'
    }`}>
      {type}
    </span>
  )
}

function StatusCell({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') {
    return (
      <span className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        <span className="text-xs text-red-500">Cancelled</span>
      </span>
    )
  }
  const currentIdx = STATUS_STEPS.indexOf(status)
  return (
    <div className="flex items-center gap-1">
      {STATUS_STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-1">
          <div className={`w-2 h-2 rounded-full transition-colors ${
            i < currentIdx  ? 'bg-gray-200' :
            i === currentIdx ? STATUS_DOT[status] :
            'bg-gray-100 border border-gray-200'
          }`} />
          {i < STATUS_STEPS.length - 1 && (
            <div className={`w-5 h-px ${i < currentIdx ? 'bg-gray-200' : 'bg-gray-100'}`} />
          )}
        </div>
      ))}
      <span className={`ml-2 text-xs font-medium ${STATUS_TEXT[status]}`}>
        {STATUS_LABEL[status]}
      </span>
    </div>
  )
}

function KPIStrip({ summary }: { summary: OrderSummary }) {
  const cards = [
    { label: 'Active Orders',    value: String(summary.active)        },
    { label: 'In Transit',       value: String(summary.inTransit)     },
    { label: 'Pending Review',   value: String(summary.pending)       },
    { label: 'Pipeline Value',   value: `$${summary.pipelineValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
  ]
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map(c => (
        <div key={c.label} className="border border-gray-200 bg-white p-6">
          <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-3">{c.label}</p>
          <p className="text-3xl font-light tabular-nums text-gray-900">{c.value}</p>
        </div>
      ))}
    </div>
  )
}

// ─── Main page ───────────────────────────────────────────────────────────────

type Filter = 'all' | 'inbound' | 'outbound'

const ACTIVE_STATUSES = new Set<OrderStatus>(['pending', 'processing', 'in_transit'])

function deriveLocalSummary(orders: Order[]): OrderSummary {
  const active = orders.filter(o => ACTIVE_STATUSES.has(o.status))
  return {
    active:        active.length,
    inTransit:     orders.filter(o => o.status === 'in_transit').length,
    pending:       orders.filter(o => o.status === 'pending').length,
    pipelineValue: active.reduce((sum, o) => sum + o.value, 0),
  }
}

export default function Orders() {
  const { orders: contextOrders } = useOrders()
  const [apiOrders,       setApiOrders]       = useState<Order[] | null>(null)
  const [summary,         setSummary]         = useState<OrderSummary>(deriveLocalSummary(contextOrders))
  const [filter,          setFilter]          = useState<Filter>('all')
  const [search,          setSearch]          = useState('')
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)

  const orders = apiOrders ?? contextOrders

  useEffect(() => {
    Promise.all([api.orders(), api.ordersSummary()])
      .then(([o, s]) => { setApiOrders(o); setSummary(s) })
      .catch(() => { setSummary(deriveLocalSummary(contextOrders)) })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = useMemo(() => {
    let rows = orders
    if (filter !== 'all') rows = rows.filter(o => o.type === filter)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(o =>
        o.id.toLowerCase().includes(q) ||
        o.product.toLowerCase().includes(q) ||
        o.origin.toLowerCase().includes(q) ||
        o.destination.toLowerCase().includes(q)
      )
    }
    return rows
  }, [orders, filter, search])

  const counts = useMemo(() => ({
    all:      orders.length,
    inbound:  orders.filter(o => o.type === 'inbound').length,
    outbound: orders.filter(o => o.type === 'outbound').length,
  }), [orders])

  const tabs: { key: Filter; label: string }[] = [
    { key: 'all',      label: `All (${counts.all})`            },
    { key: 'inbound',  label: `Inbound (${counts.inbound})`   },
    { key: 'outbound', label: `Outbound (${counts.outbound})` },
  ]

  return (
    <DashboardLayout title="Orders">
      <div className="px-4 md:px-8 py-8 max-w-screen-xl space-y-6">

        {/* KPI strip */}
        <KPIStrip summary={summary} />

        {/* Table card */}
        <div className="bg-white border border-gray-200 p-7">
          <div className="mb-6">
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">Orders</p>
            <p className="text-xl font-light text-gray-900">Inbound & outbound pipeline</p>
          </div>

          {/* Tabs + search */}
          <div className="flex items-center justify-between border-b border-gray-200 mb-0 -mx-7 px-7">
            <div className="flex">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`pb-3 mr-7 text-sm border-b-2 transition-colors ${
                    filter === tab.key
                      ? 'border-blue-600 text-gray-900 font-medium'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="border border-gray-200 px-3 py-1.5 text-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:border-blue-600 transition-colors w-56 mb-3"
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Order ID', 'Type', 'Product', 'Qty', 'Route', 'ETA', 'Status', 'Value'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-medium tracking-widest uppercase text-gray-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map(order => {
                  const expanded = expandedOrderId === order.id
                  return (
                    <Fragment key={order.id}>
                      <tr
                        onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                        className={`border-b border-gray-100 cursor-pointer transition-colors ${
                          expanded ? 'bg-gray-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className="py-4 px-4">
                          <span className="font-mono text-xs text-gray-500">{order.id}</span>
                        </td>
                        <td className="py-4 px-4">
                          <TypeBadge type={order.type} />
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-sm font-medium text-gray-900">{order.product}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="tabular-nums text-sm text-gray-700">
                            {order.quantity.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="flex items-center gap-1.5 text-xs text-gray-500">
                            <span className="truncate max-w-[100px]">{order.origin}</span>
                            <ArrowRight size={10} className="text-gray-300 flex-shrink-0" />
                            <span className="truncate max-w-[120px]">{order.destination}</span>
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="tabular-nums text-xs text-gray-500">{order.eta}</span>
                        </td>
                        <td className="py-4 px-4">
                          <StatusCell status={order.status} />
                        </td>
                        <td className="py-4 px-4">
                          <span className="tabular-nums text-sm text-gray-700">
                            ${order.value.toLocaleString()}
                          </span>
                        </td>
                      </tr>
                      {expanded && (
                        <tr key={`${order.id}-detail`} className="bg-gray-50 border-b border-gray-100">
                          <td colSpan={8} className="px-8 py-4">
                            <div className="flex items-start gap-10">
                              <div>
                                <p className="text-[10px] font-medium tracking-widest uppercase text-gray-400 mb-1.5">SKU</p>
                                <p className="font-mono text-xs text-gray-600">{order.sku}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-medium tracking-widest uppercase text-gray-400 mb-1.5">Created</p>
                                <p className="tabular-nums text-xs text-gray-600">{order.createdAt}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-medium tracking-widest uppercase text-gray-400 mb-1.5">Full Route</p>
                                <p className="text-xs text-gray-600">{order.origin} → {order.destination}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-medium tracking-widest uppercase text-gray-400 mb-1.5">ETA</p>
                                <p className="tabular-nums text-xs text-gray-600">{order.eta}</p>
                              </div>
                              <div className="ml-auto self-center">
                                <Link
                                  to={`/dashboard/inventory/${order.sku}`}
                                  onClick={e => e.stopPropagation()}
                                  className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                  View inventory →
                                </Link>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>

            {visible.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-sm text-gray-400">No orders match your filter.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
