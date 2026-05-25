import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { WarehouseStat } from '../../lib/api'

const fmt = (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)

export default function WarehouseChart({ data }: { data: WarehouseStat[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 20, left: 0, bottom: 4 }} barSize={48}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="warehouse"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: '#374151', fontFamily: 'Inter', fontWeight: 500 }}
        />
        <YAxis
          tickFormatter={fmt}
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Inter' }}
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
          formatter={(val: number, _: string, { payload }: { payload: WarehouseStat }) => [
            `${val.toLocaleString()} units · ${payload.skus} SKUs · $${payload.value.toLocaleString(undefined, { maximumFractionDigits: 0 })} value`,
            payload.warehouse,
          ]}
          labelFormatter={() => ''}
        />
        <Bar dataKey="units" fill="#2563eb" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
