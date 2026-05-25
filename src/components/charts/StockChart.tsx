import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { StockPoint } from '../../lib/api'

const lines = [
  { key: 'paracetamol',  label: 'Paracetamol 500mg', color: '#2563eb', legendColor: '#2563eb' },
  { key: 'amoxicillin',  label: 'Amoxicillin 500mg', color: '#475569', legendColor: '#475569' },
  { key: 'metformin',    label: 'Metformin 500mg',    color: '#94a3b8', legendColor: '#94a3b8' },
  { key: 'atorvastatin', label: 'Atorvastatin 20mg',  color: '#cbd5e1', legendColor: '#94a3b8' },
]

const formatTick = (v: number) => `${(v / 1000).toFixed(0)}k`

export default function StockChart({ data }: { data: StockPoint[] }) {
  return (
    <div>
      <div className="flex items-center gap-6 mb-5 flex-wrap">
        {lines.map(l => (
          <span key={l.key} className="flex items-center gap-2">
            <span
              className="block flex-shrink-0"
              style={{
                width: 20,
                height: 1.5,
                backgroundColor: l.legendColor,
              }}
            />
            <span className="text-[11px] text-gray-400">{l.label}</span>
          </span>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatTick}
            tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip
            contentStyle={{
              border: '1px solid #e5e7eb',
              borderRadius: 0,
              fontSize: 12,
              fontFamily: 'Inter',
              boxShadow: 'none',
              padding: '8px 12px',
            }}
            formatter={(val: number, name: string) => [
              val.toLocaleString() + ' units',
              lines.find(l => l.key === name)?.label ?? name,
            ]}
            labelStyle={{ color: '#6b7280', marginBottom: 4 }}
          />
          {lines.map(l => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              stroke={l.color}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0, fill: l.color }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
