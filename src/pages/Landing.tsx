import { Link } from 'react-router-dom'
import DashboardPreview from '../components/landing/DashboardPreview'
import { ArrowRight, Package, TrendingUp, AlertTriangle } from 'lucide-react'

const stats = [
  { value: '248', label: 'SKUs under management' },
  { value: '99.4%', label: 'Order fill rate' },
  { value: '< 0.3%', label: 'Expiry loss rate' },
]

const features = [
  {
    icon: Package,
    title: 'Inventory Intelligence',
    desc: 'Real-time visibility across every warehouse, batch, and lot. Track units down to the shelf location with full audit trails.',
  },
  {
    icon: TrendingUp,
    title: 'Demand Forecasting',
    desc: 'Statistical models flag reorder points before stockouts happen. Catch trends weeks in advance, not the day the shelf runs dry.',
  },
  {
    icon: AlertTriangle,
    title: 'Expiry Management',
    desc: 'Automated alerts on batches approaching their use-by window. The AI surfaces which SKUs need rotation first.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navigation */}
      <nav className="border-b border-gray-200 px-8 h-16 flex items-center justify-between">
        <span className="text-sm font-medium tracking-[0.2em] uppercase text-gray-900">
          STRATUM
        </span>
        <Link
          to="/login"
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
          Sign In
          <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 pt-16 md:pt-24 pb-16 md:pb-20">
        <div className="grid grid-cols-12 gap-8 md:gap-12 items-start">
          {/* Left */}
          <div className="col-span-12 md:col-span-5 pt-4">
            <p className="text-xs font-medium tracking-widest uppercase text-blue-600 mb-6">
              Pharmaceutical Supply Intelligence
            </p>
            <h1 className="text-5xl font-light text-gray-900 leading-tight mb-6">
              Precision control over your entire supply chain.
            </h1>
            <p className="text-base text-gray-500 leading-relaxed mb-10">
              Stratum gives logistics teams real-time visibility into pharmaceutical inventory,
              demand forecasting, and expiry management — from one structured dashboard.
              No noise, no guesswork.
            </p>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-6 py-3 hover:bg-blue-700 transition-colors"
            >
              Sign In to Stratum
              <ArrowRight size={14} strokeWidth={2} />
            </Link>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-12 pt-10 border-t border-gray-200">
              {stats.map(s => (
                <div key={s.label}>
                  <p className="text-2xl font-light tabular-nums text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — live preview */}
          <div className="col-span-12 md:col-span-7">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="border-t border-gray-200" />

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-gray-200">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              className={`p-8 md:p-10 ${i < features.length - 1 ? 'border-b md:border-b-0 md:border-r border-gray-200' : ''}`}
            >
              <Icon size={18} strokeWidth={1.5} className="text-blue-600 mb-5" />
              <h3 className="text-base font-medium text-gray-900 mb-3">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-8 py-8 flex items-center justify-between">
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-gray-400">STRATUM</span>
          <span className="text-xs text-gray-300">&copy; {new Date().getFullYear()} Stratum. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
