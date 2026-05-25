import { useState, useEffect, type ReactNode } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCommandPalette } from '../../context/CommandPaletteContext'
import { useRealtime } from '../../context/RealtimeContext'
import NotificationPanel from '../ui/NotificationPanel'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
} from 'lucide-react'

const nav = [
  { icon: LayoutDashboard, label: 'Overview',  to: '/dashboard',           activePath: '/dashboard',           exact: true  },
  { icon: Package,         label: 'Inventory', to: '/dashboard',           activePath: '/dashboard/inventory', exact: false },
  { icon: ShoppingCart,    label: 'Orders',    to: '/dashboard/orders',    activePath: '/dashboard/orders',    exact: false },
  { icon: TrendingUp,      label: 'Analytics', to: '/dashboard/analytics', activePath: '/dashboard/analytics', exact: false },
  { icon: Settings,        label: 'Settings',  to: '/dashboard/settings',  activePath: '/dashboard/settings',  exact: false },
]

function isActive(pathname: string, activePath: string, exact: boolean) {
  return exact ? pathname === activePath : pathname.startsWith(activePath)
}

export default function DashboardLayout({ children, title = 'Overview' }: { children: ReactNode; title?: string }) {
  const { logout, user }       = useAuth()
  const navigate               = useNavigate()
  const { pathname }           = useLocation()
  const { open: openPalette }  = useCommandPalette()
  const { status: wsStatus }   = useRealtime()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => { setMobileOpen(false) }, [pathname])

  return (
    <div className="flex h-screen bg-gray-50 font-sans">

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-56 bg-white border-r border-gray-200 flex flex-col shrink-0
        transition-transform duration-200
        md:relative md:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="px-6 h-16 flex items-center justify-between border-b border-gray-200">
          <span className="text-sm font-medium tracking-[0.2em] uppercase text-gray-900">
            STRATUM
          </span>
          <button
            className="md:hidden text-gray-400 hover:text-gray-700 transition-colors"
            onClick={() => setMobileOpen(false)}
          >
            <X size={15} strokeWidth={1.5} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {nav.map(({ icon: Icon, label, to, activePath, exact }) => (
            <Link
              key={label}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                isActive(pathname, activePath, exact)
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon size={15} strokeWidth={1.5} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-200">
          <button
            onClick={() => { logout(); navigate('/') }}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-400 hover:text-gray-700 transition-colors w-full"
          >
            <LogOut size={15} strokeWidth={1.5} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="bg-white border-b border-gray-200 h-16 px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-gray-400 hover:text-gray-700 transition-colors"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <p className="text-xs font-medium tracking-widest uppercase text-gray-400">{title}</p>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {wsStatus === 'connected' && (
              <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-emerald-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            )}
            {wsStatus === 'connecting' && (
              <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-amber-400">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                Connecting
              </span>
            )}
            <button
              onClick={openPalette}
              className="hidden sm:flex items-center gap-2 border border-gray-200 px-3 py-1.5 text-xs text-gray-300 hover:text-gray-500 hover:border-gray-300 transition-colors"
            >
              <Search size={11} strokeWidth={1.5} />
              <span>Search</span>
              <kbd className="ml-1 text-[10px] bg-gray-50 border border-gray-200 px-1 py-0.5 leading-none">⌘K</kbd>
            </button>
            <button
              onClick={openPalette}
              className="sm:hidden text-gray-400 hover:text-gray-700 transition-colors"
            >
              <Search size={16} strokeWidth={1.5} />
            </button>
            <span className="hidden md:block text-xs text-gray-300">
              {new Date().toLocaleDateString('en-GB', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </span>
            <NotificationPanel />
            <div
              className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0"
              title={user?.email}
            >
              <span className="text-xs text-white font-medium">
                {user?.name?.[0]?.toUpperCase() ?? 'A'}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
