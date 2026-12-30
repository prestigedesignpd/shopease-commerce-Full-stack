export interface MockShipment {
  id: string
  shipmentNumber: string
  orderIds: readonly string[]
  status: 'PLANNED' | 'IN_TRANSIT' | 'ARRIVED' | 'DELIVERED'
  origin: string
  destination: string
  createdAt: string
}

// Development-only sample data.
export const mockShipments: readonly MockShipment[] = [
  {
    id: 'SHP-001',
    shipmentNumber: 'CS-2026-001',
    orderIds: ['ORD-001'],
    status: 'IN_TRANSIT',
    origin: 'China',
    destination: 'Nigeria',
    createdAt: '2026-01-16T08:00:00Z',
  },
]
