import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  mockOrders,
  type MockOrder,
  type MockOrderItem,
  type OrderStatus,
} from '../data/mock/orders.mock'

export interface ReturnRequestRecord {
  id: string
  orderNumber: string
  itemName: string
  reason: string
  notes: string
  createdAt: string
  status: 'PENDING_REVIEW' | 'APPROVED'
}

interface CreateOrderInput {
  items: MockOrderItem[]
  totalAmount: number
  paymentMethod: string
  shippingAddress: MockOrder['shippingAddress']
}

interface OrderStoreState {
  orders: MockOrder[]
  returnRequests: ReturnRequestRecord[]
  createOrder: (input: CreateOrderInput) => MockOrder
  cancelOrder: (orderIdOrNumber: string) => void
  updateOrderStatus: (orderIdOrNumber: string, status: OrderStatus) => void
  submitReturnRequest: (payload: {
    orderNumber: string
    itemName: string
    reason: string
    notes: string
  }) => ReturnRequestRecord
  findByQuery: (query: string) => MockOrder | undefined
}

function generateNumericStamp(len: number): string {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('')
}

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set, get) => ({
      orders: mockOrders.map((o) => ({ ...o })),
      returnRequests: [],

      createOrder: ({ items, totalAmount, paymentMethod, shippingAddress }) => {
        const now = new Date()
        const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
          2,
          '0'
        )}${String(now.getDate()).padStart(2, '0')}`
        const suffix = generateNumericStamp(4)
        const orderNumber = `SE${dateStamp}${suffix}`
        const trackingNumber = `SF${dateStamp}${suffix}NG`
        const displayDate = now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
        const displayTime = now.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })

        const newOrder: MockOrder = {
          id: `ORD-${Date.now()}`,
          orderNumber,
          customerId: 'CUS-001',
          placedAt: now.toISOString(),
          displayDate,
          displayTime,
          status: 'PROCESSING',
          paymentStatus: 'PAID',
          paymentMethod,
          paymentRef: `PSK_${dateStamp}_${suffix}`,
          trackingNumber,
          courier: 'Speedaf Express',
          totalAmount,
          items,
          shippingAddress,
          milestones: [
            {
              label: 'Order Placed',
              timestamp: `${displayDate} · ${displayTime}`,
              completed: true,
              active: true,
            },
            { label: 'Processing', timestamp: 'Preparing items', completed: false },
            { label: 'Shipped', timestamp: 'Awaiting dispatch', completed: false },
            { label: 'Delivered', timestamp: 'Pending delivery', completed: false },
          ],
        }

        set((state) => ({ orders: [newOrder, ...state.orders] }))
        return newOrder
      },

      cancelOrder: (orderIdOrNumber) => {
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderIdOrNumber && order.orderNumber !== orderIdOrNumber) {
              return order
            }
            return {
              ...order,
              status: 'CANCELLED',
              milestones: order.milestones.map((m, idx) =>
                idx === 0
                  ? { ...m, active: false }
                  : { ...m, completed: false, active: false, timestamp: 'Cancelled' }
              ),
            }
          }),
        }))
      },

      updateOrderStatus: (orderIdOrNumber, status) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderIdOrNumber || order.orderNumber === orderIdOrNumber
              ? { ...order, status }
              : order
          ),
        }))
      },

      submitReturnRequest: ({ orderNumber, itemName, reason, notes }) => {
        const record: ReturnRequestRecord = {
          id: `RET-${generateNumericStamp(5)}`,
          orderNumber,
          itemName,
          reason,
          notes,
          createdAt: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          status: 'PENDING_REVIEW',
        }
        set((state) => ({ returnRequests: [record, ...state.returnRequests] }))
        return record
      },

      findByQuery: (query) => {
        const normalized = query.trim().toLowerCase().replace(/^#/, '')
        if (!normalized) return undefined
        return get().orders.find(
          (o) =>
            o.orderNumber.toLowerCase() === normalized ||
            o.trackingNumber.toLowerCase() === normalized ||
            o.paymentRef.toLowerCase() === normalized
        )
      },
    }),
    {
      name: 'shopease-orders-preview',
    }
  )
)
