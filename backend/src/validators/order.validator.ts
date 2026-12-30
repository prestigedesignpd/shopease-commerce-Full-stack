import { z } from 'zod'

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z
          .string()
          .uuid('Invalid product ID — this item is not synced with the live Supabase catalog.'),
        variantId: z.string().uuid().nullable().optional(),
        selectedColor: z.string().max(60).optional(),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, 'At least one item is required'),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(6).max(30),
    street: z.string().trim().min(3).max(240),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
  }),
  couponCode: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
})

export const orderNumberParamSchema = z.object({
  orderNumber: z.string().trim().min(3).max(40),
})

export const returnRequestSchema = z.object({
  orderItemId: z.string().uuid().nullable().optional(),
  reason: z.string().trim().min(3).max(160),
  notes: z.string().trim().max(1000).optional().nullable(),
})

export const initializePaymentSchema = z.object({
  orderNumber: z.string().trim().min(3).max(40),
  callbackUrl: z.string().url().optional(),
})

export const verifyPaymentParamSchema = z.object({
  reference: z.string().trim().min(3).max(120),
})

export const trackShipmentParamSchema = z.object({
  ref: z.string().trim().min(3).max(80),
})
