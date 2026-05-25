import { createContext, useContext, useState, type ReactNode } from 'react'
import { ordersData, type Order } from '../data/ordersData'

const STORAGE_KEY = 'stratum_orders'

function loadExtra(): Order[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') }
  catch { return [] }
}

interface OrdersContextType {
  orders: Order[]
  addOrder: (order: Order) => void
}

const OrdersContext = createContext<OrdersContextType | null>(null)

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [extraOrders, setExtraOrders] = useState<Order[]>(loadExtra)

  const orders = [...extraOrders, ...ordersData]

  function addOrder(order: Order) {
    setExtraOrders(prev => {
      const next = [order, ...prev]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  return (
    <OrdersContext.Provider value={{ orders, addOrder }}>
      {children}
    </OrdersContext.Provider>
  )
}

export function useOrders() {
  const ctx = useContext(OrdersContext)
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider')
  return ctx
}
