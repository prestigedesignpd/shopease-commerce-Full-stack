export interface MockSupplier {
  id: string
  name: string
  country: string
  status: 'ACTIVE' | 'INACTIVE'
  leadTimeDays: number
}

// Development-only sample data.
export const mockSuppliers: readonly MockSupplier[] = [
  {
    id: 'SUP-001',
    name: 'Sample Shenzhen Supplier',
    country: 'CN',
    status: 'ACTIVE',
    leadTimeDays: 7,
  },
]
