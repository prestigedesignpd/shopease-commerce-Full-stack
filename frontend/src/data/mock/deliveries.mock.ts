export interface MockDelivery {
  id: string
  orderId: string
  shipmentId: string
  status: 'PENDING' | 'OUT_FOR_DELIVERY' | 'DELIVERED'
  recipientName: string
  city: string
  state: string
  updatedAt: string
}

// Development-only sample data.
export const mockDeliveries: readonly MockDelivery[] = [
  {
    id: 'DLV-001',
    orderId: 'ORD-001',
    shipmentId: 'SHP-001',
    status: 'PENDING',
    recipientName: 'Amina Bello',
    city: 'Lagos',
    state: 'Lagos',
    updatedAt: '2026-01-16T08:00:00Z',
  },
]
