import { useEffect, useState } from 'react'
import { X, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react'
import { useToast, type Toast, type ToastType } from '../../context/ToastContext'

const config: Record<ToastType, { icon: typeof CheckCircle; color: string; bg: string; border: string }> = {
  success: { icon: CheckCircle,    color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  warning: { icon: AlertTriangle,  color: 'text-amber-600',   bg: 'bg-amber-50',   border: 'border-amber-200'   },
  error:   { icon: XCircle,        color: 'text-red-600',     bg: 'bg-red-50',      border: 'border-red-200'     },
  info:    { icon: Info,           color: 'text-blue-600',    bg: 'bg-blue-50',     border: 'border-blue-200'    },
}

function ToastItem({ toast }: { toast: Toast }) {
  const { removeToast } = useToast()
  const [visible, setVisible] = useState(false)
  const { icon: Icon, color, bg, border } = config[toast.type]

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  return (
    <div
      className={`${bg} ${border} border flex items-start gap-3 px-4 py-3 w-80 shadow-sm transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <Icon size={15} strokeWidth={1.5} className={`${color} mt-0.5 flex-shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${color}`}>{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.message}</p>
        )}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0 mt-0.5"
      >
        <X size={13} />
      </button>
    </div>
  )
}

export default function ToastContainer() {
  const { toasts } = useToast()

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} />
        </div>
      ))}
    </div>
  )
}
