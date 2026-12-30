import { z } from 'zod'

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource ID'),
})

export const slugParamSchema = z.object({
  slug: z.string().trim().min(1).max(160),
})

export const productQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  brand: z.string().trim().max(120).optional(),
  source: z.enum(['CHINA', 'NIGERIA']).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  flash: z.coerce.boolean().optional(),
  bestSeller: z.coerce.boolean().optional(),
  newArrival: z.coerce.boolean().optional(),
  sort: z
    .enum(['popular', 'price-asc', 'price-desc', 'rating-desc', 'newest'])
    .optional()
    .default('popular'),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(200).optional().default(24),
})

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140),
  parentId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().max(200).nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
})

export const updateCategorySchema = createCategorySchema.partial()

export const createBrandSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(140),
  logoUrl: z.string().url().nullable().optional(),
  logoPublicId: z.string().max(200).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  isActive: z.boolean().default(true),
})

export const updateBrandSchema = createBrandSchema.partial()

export const createAttributeSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().min(1).max(120),
  categoryId: z.string().uuid().nullable().optional(),
  type: z.enum(['select', 'color', 'text', 'size']).default('select'),
  values: z.array(z.unknown()).default([]),
  isFilterable: z.boolean().default(true),
  isRequired: z.boolean().default(false),
  isActive: z.boolean().default(true),
})

export const updateAttributeSchema = createAttributeSchema.partial()

export const createProductSchema = z.object({
  sku: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(200),
  subtitle: z.string().trim().max(200).nullable().optional(),
  slug: z.string().trim().min(2).max(220),
  description: z.string().trim().max(5000).nullable().optional(),
  categoryId: z.string().uuid(),
  subcategoryId: z.string().uuid().nullable().optional(),
  brandId: z.string().uuid().nullable().optional(),
  source: z.enum(['CHINA', 'NIGERIA']).default('CHINA'),
  status: z.enum(['draft', 'published', 'out_of_stock', 'archived']).default('draft'),
  priceKobo: z.number().int().nonnegative(),
  originalPriceKobo: z.number().int().nonnegative().nullable().optional(),
  weightGrams: z.number().int().nonnegative().nullable().optional(),
  deliveryEstimate: z.string().trim().max(80).default('7–21 days'),
  isFeatured: z.boolean().default(false),
  isFlashDeal: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        cloudinaryPublicId: z.string().max(200).nullable().optional(),
        color: z.string().max(60).nullable().optional(),
        altText: z.string().max(200).nullable().optional(),
        isPrimary: z.boolean().default(false),
        sortOrder: z.number().int().min(0).default(0),
      })
    )
    .optional(),
  variants: z
    .array(
      z.object({
        sku: z.string().trim().min(2).max(80),
        label: z.string().trim().min(1).max(120),
        color: z.string().max(60).nullable().optional(),
        colorHex: z.string().max(20).nullable().optional(),
        size: z.string().max(40).nullable().optional(),
        priceKobo: z.number().int().nonnegative(),
        isActive: z.boolean().default(true),
      })
    )
    .optional(),
})

export const updateProductSchema = createProductSchema.partial()

export const createBannerSchema = z.object({
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(240).nullable().optional(),
  position: z.string().trim().min(1).max(80).default('homepage_slider'),
  imageUrl: z.string().url(),
  cloudinaryPublicId: z.string().max(200).nullable().optional(),
  linkUrl: z.string().trim().max(400).nullable().optional(),
  ctaLabel: z.string().trim().max(80).nullable().optional(),
  status: z.enum(['active', 'scheduled', 'inactive']).default('active'),
  sortOrder: z.number().int().min(0).default(0),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
})

export const updateBannerSchema = createBannerSchema.partial()
