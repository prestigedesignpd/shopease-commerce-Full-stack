export interface MockNotification {
  id: string
  userId: string
  type: 'ORDER' | 'PAYMENT' | 'SHIPMENT'
  title: string
  message: string
  read: boolean
  createdAt: string
}

// Development-only sample data.
export const mockNotifications: readonly MockNotification[] = [
  {
    id: 'NTF-001',
    userId: 'CUS-001',
    type: 'ORDER',
    title: 'Order is processing',
    message: 'Sample order status notification.',
    read: false,
    createdAt: '2026-01-15T11:00:00Z',
  },
]
