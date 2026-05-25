import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { SettingsProvider } from './context/SettingsContext'
import { RealtimeProvider } from './context/RealtimeContext'
import { CommandPaletteProvider } from './context/CommandPaletteContext'
import { OrdersProvider } from './context/OrdersContext'
import ToastContainer from './components/ui/Toast'
import CommandPalette from './components/ui/CommandPalette'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import InventoryDetail from './pages/InventoryDetail'
import Orders from './pages/Orders'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import ProtectedRoute from './components/layout/ProtectedRoute'

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <RealtimeProvider>
          <OrdersProvider>
          <ToastProvider>
            <BrowserRouter>
              <CommandPaletteProvider>
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/login" element={<Login />} />
                  <Route
                    path="/dashboard"
                    element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
                  />
                  <Route
                    path="/dashboard/inventory/:sku"
                    element={<ProtectedRoute><InventoryDetail /></ProtectedRoute>}
                  />
                  <Route
                    path="/dashboard/orders"
                    element={<ProtectedRoute><Orders /></ProtectedRoute>}
                  />
                  <Route
                    path="/dashboard/analytics"
                    element={<ProtectedRoute><Analytics /></ProtectedRoute>}
                  />
                  <Route
                    path="/dashboard/settings"
                    element={<ProtectedRoute><Settings /></ProtectedRoute>}
                  />
                  <Route
                    path="/dashboard/*"
                    element={<ProtectedRoute><Navigate to="/dashboard" replace /></ProtectedRoute>}
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <CommandPalette />
              </CommandPaletteProvider>
              <ToastContainer />
            </BrowserRouter>
          </ToastProvider>
          </OrdersProvider>
        </RealtimeProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}
