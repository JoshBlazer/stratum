import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts'
import type { CategoryStat } from '../../lib/api'

const fmt = (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)

export default function CategoryChart({ data }: { data: CategoryStat[] }) {
  return (
    <ResponsiveContainer width="100%" height={data.length * 40 + 20}>
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 0, right: 72, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
        <XAxis
          type="number"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Inter' }}
          tickFormatter={fmt}
        />
        <YAxis
          type="category"
          dataKey="category"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#374151', fontFamily: 'Inter' }}
          width={110}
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
          formatter={(val: number, _: string, { payload }: { payload: CategoryStat }) => [
            `${val.toLocaleString()} units · ${payload.skus} SKU${payload.skus !== 1 ? 's' : ''} · $${payload.value.toFixed(0)}`,
            payload.category,
          ]}
          labelFormatter={() => ''}
        />
        <Bar dataKey="units" fill="#2563eb" maxBarSize={16} radius={[0, 2, 2, 0]}>
          <LabelList
            dataKey="units"
            position="right"
            formatter={(v: number) => v.toLocaleString()}
            style={{ fontSize: 10, fill: '#94a3b8', fontFamily: 'Inter' }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
