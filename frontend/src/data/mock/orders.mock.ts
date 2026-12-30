import { mockProducts } from './products.mock'

export type OrderStatus = 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

export interface MockOrderItem {
  productId: string
  name: string
  subtitle: string
  slug: string
  image: string
  color: string
  quantity: number
  unitPrice: number
}

export interface TrackingMilestone {
  label: string
  timestamp: string
  completed: boolean
  active?: boolean
}

export interface MockOrder {
  id: string
  orderNumber: string
  customerId: string
  placedAt: string
  displayDate: string
  displayTime: string
  status: OrderStatus
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED'
  paymentMethod: string
  paymentRef: string
  trackingNumber: string
  courier: string
  totalAmount: number
  items: MockOrderItem[]
  shippingAddress: {
    fullName: string
    street: string
    cityState: string
    phone: string
  }
  milestones: TrackingMilestone[]
}

const byId = (id: string) =>
  mockProducts.find((p) => p.id === id) ?? mockProducts[0]

const earbuds = byId('PRD-001')
const watch = byId('PRD-002')
const phone = byId('PRD-009')
const headset = byId('PRD-007')
const backpack = byId('PRD-008')

// Development-only sample orders. Replace with real backend order API.
export const mockOrders: readonly MockOrder[] = [
  {
    id: 'ORD-001',
    orderNumber: 'SE202511090842',
    customerId: 'CUS-001',
    placedAt: '2025-11-09T14:30:00Z',
    displayDate: 'Nov 9, 2025',
    displayTime: '2:30 PM',
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    paymentMethod: 'Paystack',
    paymentRef: 'PSK_20251109_842',
    trackingNumber: 'SF20251109842NG',
    courier: 'Speedaf Express',
    totalAmount: 42999,
    items: [
      {
        productId: earbuds.id,
        name: 'Wireless Earbuds Bluetooth 5.3',
        subtitle: earbuds.subtitle,
        slug: earbuds.slug,
        image: earbuds.image,
        color: 'White',
        quantity: 1,
        unitPrice: 12999,
      },
      {
        productId: watch.id,
        name: 'Smart Watch Fitness Tracker',
        subtitle: watch.subtitle,
        slug: watch.slug,
        image: watch.image,
        color: 'Black',
        quantity: 1,
        unitPrice: 14999,
      },
      {
        productId: phone.id,
        name: 'Smartphone 128GB',
        subtitle: phone.subtitle,
        slug: phone.slug,
        image: phone.image,
        color: 'Blue',
        quantity: 1,
        unitPrice: 15001,
      },
    ],
    shippingAddress: {
      fullName: 'Bright Okafor',
      street: '12 Adekunle Fajuyi Street, Garki Area 1',
      cityState: 'Abuja, FCT, 900001, Nigeria',
      phone: '+234 806 123 4567',
    },
    milestones: [
      { label: 'Order Placed', timestamp: 'Nov 9, 2025 · 2:30 PM', completed: true },
      { label: 'Processing', timestamp: 'Nov 9, 2025 · 3:00 PM', completed: true },
      { label: 'Shipped', timestamp: 'Nov 10, 2025 · 10:15 AM', completed: true },
      {
        label: 'Delivered',
        timestamp: 'Nov 11, 2025 · 1:20 PM',
        completed: true,
        active: true,
      },
    ],
  },
  {
    id: 'ORD-002',
    orderNumber: 'SE202511070745',
    customerId: 'CUS-001',
    placedAt: '2025-11-07T11:20:00Z',
    displayDate: 'Nov 7, 2025',
    displayTime: '11:20 AM',
    status: 'SHIPPED',
    paymentStatus: 'PAID',
    paymentMethod: 'Paystack',
    paymentRef: 'PSK_20251107_745',
    trackingNumber: 'SF20251107745NG',
    courier: 'Speedaf Express',
    totalAmount: 62997,
    items: [
      {
        productId: headset.id,
        name: 'Over-Ear Headset Noise Cancelling',
        subtitle: headset.subtitle,
        slug: headset.slug,
        image: headset.image,
        color: 'Silver',
        quantity: 1,
        unitPrice: 34999,
      },
      {
        productId: watch.id,
        name: 'Smart Watch Fitness Tracker',
        subtitle: watch.subtitle,
        slug: watch.slug,
        image: watch.image,
        color: 'Black',
        quantity: 1,
        unitPrice: 14999,
      },
      {
        productId: earbuds.id,
        name: 'Wireless Earbuds Bluetooth 5.3',
        subtitle: earbuds.subtitle,
        slug: earbuds.slug,
        image: earbuds.image,
        color: 'White',
        quantity: 1,
        unitPrice: 12999,
      },
    ],
    shippingAddress: {
      fullName: 'Bright Okafor',
      street: '12 Adekunle Fajuyi Street, Gbagada',
      cityState: 'Lagos, Nigeria',
      phone: '+234 806 123 4567',
    },
    milestones: [
      { label: 'Order Placed', timestamp: 'Nov 7, 2025 · 11:20 AM', completed: true },
      { label: 'Processing', timestamp: 'Nov 7, 2025 · 1:45 PM', completed: true },
      {
        label: 'Shipped',
        timestamp: 'Nov 8, 2025 · 9:00 AM',
        completed: true,
        active: true,
      },
      { label: 'Delivered', timestamp: 'Pending delivery', completed: false },
    ],
  },
  {
    id: 'ORD-003',
    orderNumber: 'SE202510280933',
    customerId: 'CUS-001',
    placedAt: '2025-10-28T16:15:00Z',
    displayDate: 'Oct 28, 2025',
    displayTime: '4:15 PM',
    status: 'PROCESSING',
    paymentStatus: 'PAID',
    paymentMethod: 'Card Payment',
    paymentRef: 'PSK_20251028_933',
    trackingNumber: 'SF20251028933NG',
    courier: 'GIG Logistics',
    totalAmount: 31998,
    items: [
      {
        productId: backpack.id,
        name: 'White Faux Leather Backpack',
        subtitle: backpack.subtitle,
        slug: backpack.slug,
        image: backpack.image,
        color: 'White',
        quantity: 1,
        unitPrice: 16999,
      },
      {
        productId: watch.id,
        name: 'Smart Watch Fitness Tracker',
        subtitle: watch.subtitle,
        slug: watch.slug,
        image: watch.image,
        color: 'Black',
        quantity: 1,
        unitPrice: 14999,
      },
    ],
    shippingAddress: {
      fullName: 'Bright Okafor',
      street: 'Plot 45, Victoria Island',
      cityState: 'Lagos, Nigeria',
      phone: '+234 802 987 6543',
    },
    milestones: [
      { label: 'Order Placed', timestamp: 'Oct 28, 2025 · 4:15 PM', completed: true },
      {
        label: 'Processing',
        timestamp: 'Oct 28, 2025 · 5:00 PM',
        completed: true,
        active: true,
      },
      { label: 'Shipped', timestamp: 'Awaiting dispatch', completed: false },
      { label: 'Delivered', timestamp: 'Pending delivery', completed: false },
    ],
  },
]
