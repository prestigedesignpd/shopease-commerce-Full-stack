export interface MockInventory {
  id: string
  productId: string
  location: 'CHINA_WAREHOUSE' | 'NIGERIA_WAREHOUSE'
  quantity: number
  reservedQuantity: number
  updatedAt: string
}

// Development-only sample data. Never present this as verified stock.
export const mockInventory: readonly MockInventory[] = [
  {
    id: 'INV-001',
    productId: 'PRD-001',
    location: 'CHINA_WAREHOUSE',
    quantity: 50,
    reservedQuantity: 5,
    updatedAt: '2026-01-15T12:00:00Z',
  },
]
