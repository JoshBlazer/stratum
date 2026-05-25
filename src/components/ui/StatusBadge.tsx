import { StockStatus } from '../../data/mockData'

const config: Record<StockStatus, { dot: string; text: string }> = {
  'In Stock':  { dot: 'bg-emerald-500', text: 'text-emerald-700' },
  'Low Stock': { dot: 'bg-amber-400',   text: 'text-amber-700'   },
  'Critical':  { dot: 'bg-red-500',     text: 'text-red-700'     },
  'Expired':   { dot: 'bg-gray-300',    text: 'text-gray-400'    },
}

export default function StatusBadge({ status }: { status: StockStatus }) {
  const c = config[status]
  return (
    <span className="flex items-center gap-2">
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.dot}`} />
      <span className={`text-xs font-medium ${c.text}`}>{status}</span>
    </span>
  )
}
