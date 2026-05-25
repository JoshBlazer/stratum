import { useState } from 'react'
import { type InsightCategory, type Insight, type InsightSeverity } from '../../lib/insights'
import type { InsightsData } from '../../lib/api'
import { useToast } from '../../context/ToastContext'
import CreatePOModal from '../ui/CreatePOModal'
import { Cpu } from 'lucide-react'

const severityConfig: Record<InsightSeverity, { dot: string; label: string; text: string }> = {
  critical: { dot: 'bg-red-500',   label: 'Critical', text: 'text-red-600'   },
  warning:  { dot: 'bg-amber-400', label: 'Warning',  text: 'text-amber-600' },
  info:     { dot: 'bg-blue-400',  label: 'Info',     text: 'text-blue-600'  },
}

const tabs: { key: InsightCategory; label: string }[] = [
  { key: 'reorder', label: 'Reorder Alerts'  },
  { key: 'expiry',  label: 'Expiry Alerts'   },
  { key: 'anomaly', label: 'Anomaly Signals' },
]

function InsightRow({
  insight,
  onReorder,
}: {
  insight: Insight
  onReorder: (i: Insight) => void
}) {
  const s = severityConfig[insight.severity]
  const { addToast } = useToast()

  function handleAction() {
    if (insight.category === 'reorder') {
      onReorder(insight)
    } else {
      addToast({
        type:    insight.severity === 'critical' ? 'error' : insight.severity === 'warning' ? 'warning' : 'info',
        title:   insight.action,
        message: `${insight.title} · ${insight.sku}`,
      })
    }
  }

  return (
    <div className="py-4 border-b border-gray-100 last:border-0 flex items-start justify-between gap-6">
      <div className="flex items-start gap-3 min-w-0">
        <span className={`w-1.5 h-1.5 rounded-full mt-[5px] flex-shrink-0 ${s.dot}`} />
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`text-[10px] font-semibold tracking-widest uppercase ${s.text}`}>
              {s.label}
            </span>
            <span className="text-sm font-medium text-gray-900">{insight.title}</span>
            <span className="font-mono text-xs text-gray-400 flex-shrink-0">{insight.sku}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{insight.detail}</p>
        </div>
      </div>
      <button
        onClick={handleAction}
        className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors whitespace-nowrap flex-shrink-0 mt-0.5"
      >
        {insight.category === 'reorder' ? 'Create PO →' : `${insight.action} →`}
      </button>
    </div>
  )
}

export default function InsightsPanel({ insights }: { insights: InsightsData }) {
  const [activeTab,   setActiveTab]   = useState<InsightCategory>('reorder')
  const [generatedAt]                 = useState(() => new Date())
  const [poInsight,   setPoInsight]   = useState<Insight | null>(null)

  const totalCount = Object.values(insights).reduce((sum, arr) => sum + arr.length, 0)
  const active = insights[activeTab]

  return (
    <>
      <div className="bg-white border border-gray-200 p-7">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Cpu size={15} strokeWidth={1.5} className="text-blue-600" />
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-gray-400">
                AI Recommendations
              </p>
              <p className="text-xl font-light text-gray-900 mt-0.5">
                {totalCount} item{totalCount !== 1 ? 's' : ''} require attention
              </p>
            </div>
          </div>
          <span className="text-xs text-gray-300">
            {generatedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className="flex border-b border-gray-200 -mx-7 px-7">
          {tabs.map(tab => {
            const count = insights[tab.key].length
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 pb-3 mr-8 text-sm border-b-2 transition-colors ${
                  isActive
                    ? 'border-blue-600 text-gray-900 font-medium'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-sm font-medium ${
                  isActive ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-400'
                }`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-1">
          {active.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-gray-400">No alerts in this category.</p>
            </div>
          ) : (
            active.map(insight => (
              <InsightRow
                key={insight.id}
                insight={insight}
                onReorder={setPoInsight}
              />
            ))
          )}
        </div>
      </div>

      {poInsight && (
        <CreatePOModal insight={poInsight} onClose={() => setPoInsight(null)} />
      )}
    </>
  )
}
