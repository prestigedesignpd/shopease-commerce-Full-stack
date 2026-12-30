import { z } from 'zod'

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource ID'),
})

export const inventoryAdjustmentSchema = z.object({
  inventoryId: z.string().uuid(),
  type: z.enum(['stock_in', 'adjustment', 'return_restock']),
  delta: z.number().int().refine((n) => n !== 0, 'Delta cannot be zero'),
  reason: z.string().trim().min(2).max(240),
})

export const createWarehouseSchema = z.object({
  code: z.string().trim().min(2).max(30).toUpperCase(),
  name: z.string().trim().min(2).max(120),
  country: z.string().trim().length(2).toUpperCase(),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(3).max(240),
  contactPhone: z.string().trim().max(30).optional().nullable(),
  isActive: z.boolean().default(true),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'pending_payment',
    'confirmed',
    'processing',
    'partially_shipped',
    'shipped',
    'delivered',
    'cancelled',
    'refunded',
  ]),
  note: z.string().trim().max(400).optional(),
})

export const createShipmentSchema = z.object({
  shipmentRef: z.string().trim().min(3).max(80),
  originWarehouseId: z.string().uuid().nullable().optional(),
  destinationWarehouseId: z.string().uuid().nullable().optional(),
  carrier: z.string().trim().max(120).optional().nullable(),
  mode: z.enum(['air', 'sea', 'local']).default('air'),
  weightKg: z.number().nonnegative().nullable().optional(),
  estimatedArrivalAt: z.string().datetime().nullable().optional(),
})

export const updateShipmentStatusSchema = z.object({
  status: z.enum([
    'preparing',
    'in_transit',
    'customs_clearance',
    'arrived_nigeria',
    'out_for_delivery',
    'delivered',
    'delayed',
    'cancelled',
  ]),
  note: z.string().trim().max(300).optional(),
  location: z.string().trim().max(120).optional(),
})

export const shipmentAllocationSchema = z.object({
  orderItemId: z.string().uuid(),
  allocatedQuantity: z.number().int().positive(),
})

export const moderateReviewSchema = z.object({
  status: z.enum(['pending', 'approved', 'flagged', 'rejected']),
  isFeatured: z.boolean().optional(),
  adminReply: z.string().trim().max(1000).optional().nullable(),
})

export const createCouponSchema = z.object({
  code: z.string().trim().min(2).max(40).toUpperCase(),
  description: z.string().trim().max(240).optional().nullable(),
  discountType: z.enum(['percentage', 'fixed', 'free_shipping']),
  discountValue: z.number().nonnegative().default(0),
  minOrderKobo: z.number().int().nonnegative().default(0),
  usageLimit: z.number().int().positive().nullable().optional(),
  status: z.enum(['active', 'scheduled', 'expired', 'disabled']).default('active'),
  validUntil: z.string().datetime().nullable().optional(),
})

export const createPromotionSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(500).optional().nullable(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().nonnegative(),
  status: z.enum(['draft', 'active', 'scheduled', 'ended']).default('draft'),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
  bannerUrl: z.string().url().nullable().optional(),
})

export const createAdminUserSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
  role: z.enum([
    'super_admin',
    'manager',
    'operations',
    'support',
    'sales',
    'content',
    'marketing',
    'auditor',
  ]),
})

export const updateAdminRoleSchema = z.object({
  role: z.enum([
    'super_admin',
    'manager',
    'operations',
    'support',
    'sales',
    'content',
    'marketing',
    'auditor',
  ]),
  isActive: z.boolean().optional(),
})

export const updateAdminPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

export const updateSettingSchema = z.object({
  key: z.string().trim().min(2).max(80),
  value: z.record(z.string(), z.unknown()),
})

export const supportTicketSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().max(30).optional().nullable(),
  orderNumber: z.string().trim().max(40).optional().nullable(),
  topic: z.string().trim().min(2).max(80),
  message: z.string().trim().min(5).max(3000),
})

export const updateWarehouseSchema = createWarehouseSchema.partial()

export const updateCustomerStatusSchema = z.object({
  isActive: z.boolean(),
})

export const updateReturnStatusSchema = z.object({
  status: z.enum(['pending_review', 'approved', 'rejected', 'received', 'refunded']),
})

export const shippingEstimateSchema = z.object({
  zone: z.enum(['lagos', 'south-west', 'fct-north-central', 'south-south-east', 'north']),
  mode: z.enum(['local', 'air']),
  weightKg: z.number().min(0.1).max(100).default(1),
})

export const updateSupportTicketStatusSchema = z.object({
  status: z.enum(['open', 'in_progress', 'resolved', 'closed']),
})

export const sendTestEmailSchema = z.object({
  to: z.string().trim().toLowerCase().email('Enter a valid recipient email'),
})
