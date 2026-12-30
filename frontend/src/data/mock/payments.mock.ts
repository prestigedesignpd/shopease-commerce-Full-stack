export interface MockPayment {
  id: string
  orderId: string
  provider: 'PAYSTACK'
  reference: string
  amount: number
  currency: 'NGN'
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED'
  createdAt: string
}

// Development-only sample data. Never use for mock payment success in production.
export const mockPayments: readonly MockPayment[] = [
  {
    id: 'PAY-001',
    orderId: 'ORD-001',
    provider: 'PAYSTACK',
    reference: 'MOCK-PAY-001',
    amount: 12500,
    currency: 'NGN',
    status: 'SUCCESSFUL',
    createdAt: '2026-01-15T10:05:00Z',
  },
]
