export interface MockCustomer {
  id: string
  name: string
  email: string
  phone: string
  status: 'ACTIVE' | 'INACTIVE'
  createdAt: string
}

// Development-only sample data. Do not use as real customer records.
export const mockCustomers: readonly MockCustomer[] = [
  {
    id: 'CUS-001',
    name: 'Amina Bello',
    email: 'amina@example.com',
    phone: '+2348000000001',
    status: 'ACTIVE',
    createdAt: '2026-01-01T09:00:00Z',
  },
]
