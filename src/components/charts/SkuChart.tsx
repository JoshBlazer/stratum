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

export interface SkuChartPoint {
  month: string
  quantity?: number
  projected?: number
}

interface Props {
  data: SkuChartPoint[]
  reorderPoint: number
}

const formatTick = (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)

export default function SkuChart({ data, reorderPoint }: Props) {
  return (
    <div>
      <div className="flex items-center gap-6 mb-4 flex-wrap">
        <span className="flex items-center gap-2">
          <span className="block w-5 flex-shrink-0" style={{ height: 1.5, backgroundColor: '#2563eb' }} />
          <span className="text-[11px] text-gray-400">Actual stock</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="block w-5 flex-shrink-0" style={{ height: 1.5, backgroundColor: '#94a3b8', borderTop: '1.5px dashed #94a3b8' }} />
          <span className="text-[11px] text-gray-400">Projected</span>
        </span>
      </div>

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
            formatter={(val: number, name: string) => [
              val.toLocaleString() + ' units',
              name === 'projected' ? 'Projected' : 'Stock level',
            ]}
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
            connectNulls={false}
            activeDot={{ r: 3, strokeWidth: 0, fill: '#2563eb' }}
          />
          <Line
            type="monotone"
            dataKey="projected"
            stroke="#94a3b8"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
            connectNulls={false}
            activeDot={{ r: 3, strokeWidth: 0, fill: '#94a3b8' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
