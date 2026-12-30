export const orderStatuses = [
  'PENDING',
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
] as const

export const paymentStatuses = ['PENDING', 'SUCCESSFUL', 'FAILED'] as const
export const shipmentStatuses = [
  'PLANNED',
  'IN_TRANSIT',
  'ARRIVED',
  'DELIVERED',
] as const
export const deliveryStatuses = [
  'PENDING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const
