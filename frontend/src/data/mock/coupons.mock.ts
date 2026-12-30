export interface MockCoupon {
  id: string
  code: string
  type: 'PERCENTAGE' | 'FIXED'
  value: number
  currency: 'NGN'
  expiresAt: string
  isActive: boolean
}

// Development-only sample data. Never present this as a live promotion.
export const mockCoupons: readonly MockCoupon[] = [
  {
    id: 'CPN-001',
    code: 'WELCOME10',
    type: 'PERCENTAGE',
    value: 10,
    currency: 'NGN',
    expiresAt: '2026-12-31T23:59:59Z',
    isActive: true,
  },
]
