import { z } from 'zod'

export const wishlistProductParamSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
})

export const notificationIdParamSchema = z.object({
  id: z.string().uuid('Invalid notification ID'),
})

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Review must be at least 5 characters').max(2000),
  variantLabel: z.string().trim().max(120).optional().nullable(),
})

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().trim().min(5).max(2000).optional(),
})

export const productIdParamSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
})

export const reviewIdParamSchema = z.object({
  id: z.string().uuid('Invalid review ID'),
})
