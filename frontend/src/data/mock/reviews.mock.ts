export interface MockReview {
  id: string
  productId: string
  customerId: string
  customerName: string
  location: string
  rating: number
  title: string
  comment: string
  variant: string
  verifiedPurchase: boolean
  helpfulCount: number
  status: 'PENDING' | 'APPROVED'
  createdAt: string
}

// Development-only sample data. Never present this as verified live customer feedback.
export const mockReviews: readonly MockReview[] = [
  {
    id: 'REV-001',
    productId: 'PRD-001',
    customerId: 'CUS-001',
    customerName: 'Chidinma Okafor',
    location: 'Lagos',
    rating: 5,
    title: 'Exceeded my expectations for the price',
    comment:
      'Arrived neatly packaged within the estimated delivery window. Build quality feels solid and it works straight out of the box without any issues.',
    variant: 'White',
    verifiedPurchase: true,
    helpfulCount: 24,
    status: 'APPROVED',
    createdAt: '2026-12-10T10:30:00Z',
  },
  {
    id: 'REV-002',
    productId: 'PRD-001',
    customerId: 'CUS-002',
    customerName: 'Ibrahim Musa',
    location: 'Abuja',
    rating: 5,
    title: 'Great value and reliable tracking',
    comment:
      'I was worried about ordering cross-border at first, but the updates were clear and the item arrived in Abuja in good condition. Definitely ordering again.',
    variant: 'Black',
    verifiedPurchase: true,
    helpfulCount: 19,
    status: 'APPROVED',
    createdAt: '2026-12-06T14:15:00Z',
  },
  {
    id: 'REV-003',
    productId: 'PRD-001',
    customerId: 'CUS-003',
    customerName: 'Tunde Adeyemi',
    location: 'Ibadan',
    rating: 4,
    title: 'Very good quality, slightly long wait',
    comment:
      'The product itself is genuinely nice and matches the photos closely. Delivery took a little over two weeks since it came from China, which was expected.',
    variant: 'Black',
    verifiedPurchase: true,
    helpfulCount: 11,
    status: 'APPROVED',
    createdAt: '2026-11-29T09:45:00Z',
  },
  {
    id: 'REV-004',
    productId: 'PRD-001',
    customerId: 'CUS-004',
    customerName: 'Amina Bello',
    location: 'Kano',
    rating: 5,
    title: 'Smooth checkout and well packed',
    comment:
      'Payment with Paystack was quick and the packaging kept everything safe during transit. Bought one for myself and another as a gift for my sister.',
    variant: 'Pink',
    verifiedPurchase: true,
    helpfulCount: 16,
    status: 'APPROVED',
    createdAt: '2026-11-22T16:20:00Z',
  },
  {
    id: 'REV-005',
    productId: 'PRD-001',
    customerId: 'CUS-005',
    customerName: 'Emeka Nwosu',
    location: 'Port Harcourt',
    rating: 4,
    title: 'Worth every naira',
    comment:
      'Clean finish, feels durable for daily use, and performs just as described. Customer care also responded quickly when I asked about my delivery status.',
    variant: 'Blue',
    verifiedPurchase: true,
    helpfulCount: 8,
    status: 'APPROVED',
    createdAt: '2026-11-15T11:00:00Z',
  },
  {
    id: 'REV-006',
    productId: 'PRD-001',
    customerId: 'CUS-006',
    customerName: 'Zainab Lawal',
    location: 'Kaduna',
    rating: 5,
    title: 'Exactly what I needed',
    comment:
      'Looks even better in person. Really happy with the quality compared to what similar items cost in local stores around here.',
    variant: 'White',
    verifiedPurchase: true,
    helpfulCount: 13,
    status: 'APPROVED',
    createdAt: '2026-11-08T18:10:00Z',
  },
  {
    id: 'REV-007',
    productId: 'PRD-001',
    customerId: 'CUS-007',
    customerName: 'David Eze',
    location: 'Enugu',
    rating: 5,
    title: 'Reliable seller experience',
    comment:
      'Everything was straightforward from adding to cart to receiving the parcel. Will keep checking Flash Deals for more items.',
    variant: 'Black',
    verifiedPurchase: true,
    helpfulCount: 6,
    status: 'APPROVED',
    createdAt: '2026-11-01T13:25:00Z',
  },
]
