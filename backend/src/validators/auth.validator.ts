import { z } from 'zod'

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  phone: z.string().trim().max(30).optional(),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(20, 'Invalid reset token'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

export const verifyEmailSchema = z.object({
  token: z.string().min(20, 'Invalid verification token'),
})

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid admin email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  preferredCurrency: z.string().trim().length(3).toUpperCase().optional(),
  preferredLanguage: z.string().trim().min(2).max(10).optional(),
  emailNotifications: z.boolean().optional(),
  smsNotifications: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
})

export const createAddressSchema = z.object({
  label: z.string().trim().min(1).max(60),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  street: z.string().trim().min(3).max(240),
  city: z.string().trim().min(2).max(80),
  lga: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(20).optional().nullable(),
  type: z.enum(['home', 'office', 'other']).default('home'),
  isDefault: z.boolean().default(false),
})

export const updateAddressSchema = createAddressSchema.partial()

export const addressIdParamSchema = z.object({
  id: z.string().uuid('Invalid address ID'),
})
