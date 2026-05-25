import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type InventoryItem } from '../../data/mockData'
import StatusBadge from '../ui/StatusBadge'
import { ChevronUp, ChevronDown, Download } from 'lucide-react'

function exportCSV(rows: InventoryItem[]) {
  const headers = ['SKU', 'Product', 'Category', 'Quantity', 'Location', 'Lot', 'Expiry', 'Status', 'Unit Cost']
  const lines = rows.map(r =>
    [r.sku, r.name, r.category, r.quantity, r.location, r.lot, r.expiry, r.status, r.unitCost].join(',')
  )
  const csv = [headers.join(','), ...lines].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `stratum-inventory-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const col = createColumnHelper<InventoryItem>()

const columns = [
  col.accessor('sku', {
    header: 'SKU',
    cell: i => <span className="font-mono text-xs text-gray-400">{i.getValue()}</span>,
  }),
  col.accessor('name', {
    header: 'Product',
    cell: i => <span className="text-sm font-medium text-gray-900">{i.getValue()}</span>,
  }),
  col.accessor('category', {
    header: 'Category',
    cell: i => <span className="text-xs text-gray-500">{i.getValue()}</span>,
  }),
  col.accessor('quantity', {
    header: 'Qty',
    cell: i => (
      <span className="tabular-nums text-sm text-gray-700">
        {i.getValue().toLocaleString()}
      </span>
    ),
  }),
  col.accessor('location', {
    header: 'Location',
    cell: i => <span className="font-mono text-xs text-gray-400">{i.getValue()}</span>,
  }),
  col.accessor('lot', {
    header: 'Lot',
    cell: i => <span className="font-mono text-xs text-gray-400">{i.getValue()}</span>,
  }),
  col.accessor('expiry', {
    header: 'Expiry',
    cell: i => <span className="tabular-nums text-xs text-gray-500">{i.getValue()}</span>,
  }),
  col.accessor('status', {
    header: 'Status',
    cell: i => <StatusBadge status={i.getValue()} />,
  }),
]

export default function InventoryTable({ data, flashedSkus }: { data: InventoryItem[]; flashedSkus?: Set<string> }) {
  const navigate = useNavigate()
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <input
          value={globalFilter}
          onChange={e => setGlobalFilter(e.target.value)}
          placeholder="Filter by product, SKU, category..."
          className="border border-gray-200 px-4 py-2 text-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:border-blue-600 transition-colors w-72"
        />
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-400">
            {table.getFilteredRowModel().rows.length} items
          </span>
          <button
            onClick={() => exportCSV(table.getFilteredRowModel().rows.map(r => r.original))}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors border border-gray-200 px-3 py-1.5 hover:border-gray-300"
          >
            <Download size={11} strokeWidth={1.5} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id} className="border-b border-gray-200">
                {hg.headers.map(header => (
                  <th
                    key={header.id}
                    className="text-left py-3 px-4 cursor-pointer select-none group"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <span className="flex items-center gap-1 text-xs font-medium tracking-widest uppercase text-gray-400 group-hover:text-gray-600 transition-colors">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === 'asc'  && <ChevronUp   size={10} />}
                      {header.column.getIsSorted() === 'desc' && <ChevronDown size={10} />}
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-16 text-center">
                  <p className="text-sm text-gray-400 mb-2">
                    No items match <span className="font-mono">"{globalFilter}"</span>
                  </p>
                  <button
                    onClick={() => setGlobalFilter('')}
                    className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Clear filter
                  </button>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr
                  key={row.id}
                  className={`border-b border-gray-100 cursor-pointer transition-colors ${
                    flashedSkus?.has(row.original.sku) ? 'row-flash' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => navigate(`/dashboard/inventory/${row.original.sku}`)}
                >
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="py-4 px-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
