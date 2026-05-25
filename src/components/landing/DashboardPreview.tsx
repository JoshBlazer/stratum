import {
  LineChart,
  Line,
  XAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts'
import { chartData, inventoryData } from '../../data/mockData'
import { LayoutDashboard, Package, ShoppingCart, TrendingUp, Settings } from 'lucide-react'

const kpis = [
  { label: 'Total SKUs', value: '248'   },
  { label: 'Units',      value: '1.28M' },
  { label: 'Alerts',     value: '12',   alert: true },
  { label: 'Expiring',   value: '8'     },
]

const navItems = [
  { icon: LayoutDashboard, label: 'Overview',  active: true  },
  { icon: Package,         label: 'Inventory', active: false },
  { icon: ShoppingCart,    label: 'Orders',    active: false },
  { icon: TrendingUp,      label: 'Analytics', active: false },
  { icon: Settings,        label: 'Settings',  active: false },
]

const statusColor: Record<string, string> = {
  'In Stock':  '#10b981',
  'Low Stock': '#f59e0b',
  'Critical':  '#ef4444',
  'Expired':   '#9ca3af',
}

export default function DashboardPreview() {
  return (
    <div className="border border-gray-200 bg-white overflow-hidden" style={{ borderRadius: 2 }}>
      {/* Browser chrome */}
      <div className="border-b border-gray-100 bg-gray-50 px-4 py-2.5 flex items-center gap-3">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gray-200" />
          <span className="w-2.5 h-2.5 rounded-full bg-gray-200" />
          <span className="w-2.5 h-2.5 rounded-full bg-gray-200" />
        </div>
        <div className="flex-1 bg-white border border-gray-200 px-3 py-0.5">
          <span className="text-[10px] text-gray-400 font-mono">app.stratum.io/dashboard</span>
        </div>
      </div>

      <div className="flex" style={{ height: 460 }}>
        {/* Sidebar */}
        <div className="bg-white border-r border-gray-100 flex flex-col shrink-0" style={{ width: 88 }}>
          <div className="px-3 py-3 border-b border-gray-100">
            <span className="text-[7px] font-semibold tracking-[0.2em] uppercase text-gray-900">STRATUM</span>
          </div>
          <div className="px-2 py-2 flex flex-col gap-0.5">
            {navItems.map(({ icon: Icon, label, active }) => (
              <div
                key={label}
                className={`flex items-center gap-1.5 px-2 py-1.5 ${
                  active ? 'bg-blue-50' : ''
                }`}
              >
                <Icon
                  size={8}
                  strokeWidth={1.5}
                  className={active ? 'text-blue-600' : 'text-gray-400'}
                />
                <span className={`text-[7px] font-medium ${active ? 'text-blue-600' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 bg-gray-50 p-3 overflow-hidden flex flex-col gap-2.5">

          {/* Header strip */}
          <div className="bg-white border border-gray-100 px-3 py-2 flex items-center justify-between">
            <span className="text-[7px] font-medium tracking-widest uppercase text-gray-400">Overview</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-emerald-400" />
              <span className="text-[7px] text-emerald-500">Live</span>
            </div>
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-4 gap-1.5">
            {kpis.map(k => (
              <div key={k.label} className="bg-white border border-gray-100 p-2">
                <p className="text-[6px] font-medium tracking-widest uppercase text-gray-400 mb-1">
                  {k.label}
                </p>
                <p className={`text-base font-light tabular-nums leading-none ${k.alert ? 'text-red-500' : 'text-gray-900'}`}>
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-white border border-gray-100 p-2.5 flex-shrink-0">
            <p className="text-[6px] font-medium tracking-widest uppercase text-gray-400 mb-1.5">
              Stock Movement
            </p>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={chartData} margin={{ top: 2, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 6, fill: '#94a3b8', fontFamily: 'Inter' }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                />
                <Line type="monotone" dataKey="paracetamol"  stroke="#2563eb" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="amoxicillin"  stroke="#475569" strokeWidth={1}   dot={false} />
                <Line type="monotone" dataKey="metformin"    stroke="#94a3b8" strokeWidth={1}   dot={false} />
                <Line type="monotone" dataKey="atorvastatin" stroke="#cbd5e1" strokeWidth={1}   dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Mini table */}
          <div className="bg-white border border-gray-100 flex-1 overflow-hidden">
            <div
              className="grid border-b border-gray-100 px-3 py-1.5"
              style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr' }}
            >
              {['SKU', 'Product', 'Qty', 'Status'].map(h => (
                <span key={h} className="text-[6px] font-medium tracking-widest uppercase text-gray-400">
                  {h}
                </span>
              ))}
            </div>
            {inventoryData.slice(0, 5).map(item => (
              <div
                key={item.sku}
                className="grid border-b border-gray-50 px-3 py-1.5"
                style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr' }}
              >
                <span className="font-mono text-[7px] text-gray-400 truncate">{item.sku.replace('STR-', '')}</span>
                <span className="text-[7px] text-gray-700 truncate pr-2">
                  {item.name.split(' ').slice(0, 2).join(' ')}
                </span>
                <span className="tabular-nums text-[7px] text-gray-600">
                  {item.quantity.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="w-1 h-1 rounded-full flex-shrink-0"
                    style={{ backgroundColor: statusColor[item.status] }}
                  />
                  <span className="text-[7px] text-gray-500">{item.status.split(' ')[0]}</span>
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}
