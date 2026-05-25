interface ChangeIndicator {
  delta:   number
  label?:  string
  invert?: boolean // true = fewer is better (e.g. alert counts)
}

interface KPICardProps {
  label:   string
  value:   string | number
  subtext?: string
  alert?:  boolean
  change?: ChangeIndicator
}

export default function KPICard({ label, value, subtext, alert, change }: KPICardProps) {
  const showChange = change && change.delta !== 0
  const isPositive = showChange
    ? change.invert ? change.delta < 0 : change.delta > 0
    : false

  return (
    <div className="border border-gray-200 bg-white p-6">
      <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-4">
        {label}
      </p>
      <p className={`text-3xl font-light tabular-nums ${alert ? 'text-red-500' : 'text-gray-900'}`}>
        {value}
      </p>
      {subtext && (
        <p className="text-xs text-gray-400 mt-2">{subtext}</p>
      )}
      {showChange && (
        <p className={`text-xs mt-1.5 tabular-nums font-medium ${isPositive ? 'text-emerald-500' : 'text-red-400'}`}>
          {change.delta > 0 ? '↑' : '↓'} {Math.abs(change.delta)}{change.label ? ` ${change.label}` : ''}
        </p>
      )}
    </div>
  )
}
