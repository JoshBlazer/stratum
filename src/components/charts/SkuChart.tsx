import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import type { SkuHistoryPoint } from '../../lib/api'

interface Props {
  data: SkuHistoryPoint[]
  reorderPoint: number
}

const formatTick = (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)

export default function SkuChart({ data, reorderPoint }: Props) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 20, left: 0, bottom: 4 }}>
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
          width={40}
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
          formatter={(val: number) => [val.toLocaleString() + ' units', 'Stock level']}
          labelStyle={{ color: '#6b7280', marginBottom: 4 }}
        />
        <ReferenceLine
          y={reorderPoint}
          stroke="#f87171"
          strokeDasharray="4 3"
          strokeWidth={1}
          label={{
            value: 'Reorder threshold',
            position: 'insideTopRight',
            fontSize: 10,
            fill: '#f87171',
            fontFamily: 'Inter',
            dy: -6,
          }}
        />
        <Line
          type="monotone"
          dataKey="quantity"
          stroke="#2563eb"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, strokeWidth: 0, fill: '#2563eb' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
