import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config()

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  FRONTEND_URL: z.string().default('http://localhost:5173'),

  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),

  JWT_SECRET: z.string().default('dev-only-customer-jwt-secret-change-me-32chars'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  ADMIN_JWT_SECRET: z.string().default('dev-only-admin-jwt-secret-change-me-32chars'),
  ADMIN_JWT_EXPIRES_IN: z.string().default('12h'),
  COOKIE_DOMAIN: z.string().optional().default(''),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),

  PAYSTACK_SECRET_KEY: z.string().optional().default(''),
  PAYSTACK_PUBLIC_KEY: z.string().optional().default(''),
  PAYSTACK_WEBHOOK_SECRET: z.string().optional().default(''),

  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('ShopEase <no-reply@shopease.ng>'),
  SUPPORT_EMAIL: z.string().optional().default(''),

  // Optional initial/synced Super Admin credentials (never exposed to frontend)
  SEED_ADMIN_NAME: z.string().optional().default('Super Admin'),
  SEED_ADMIN_EMAIL: z.string().optional().default(''),
  SEED_ADMIN_PASSWORD: z.string().optional().default(''),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const details = parsed.error.flatten().fieldErrors
  console.error('Invalid environment configuration:', details)
  throw new Error(`Invalid environment configuration: ${JSON.stringify(details)}`)
}

if (
  parsed.data.NODE_ENV === 'production' &&
  (parsed.data.JWT_SECRET.startsWith('dev-only-') ||
    parsed.data.ADMIN_JWT_SECRET.startsWith('dev-only-') ||
    parsed.data.JWT_SECRET.length < 32 ||
    parsed.data.ADMIN_JWT_SECRET.length < 32)
) {
  const msg =
    'SECURITY ERROR: Production requires strong 32+ char JWT_SECRET and ADMIN_JWT_SECRET in environment variables.'
  console.error(msg)
  throw new Error(msg)
}

export const env = {
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  isDev: parsed.data.NODE_ENV === 'development',
  allowedOrigins: parsed.data.FRONTEND_URL.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  isSupabaseConfigured:
    parsed.data.SUPABASE_URL.length > 0 &&
    parsed.data.SUPABASE_SERVICE_ROLE_KEY.length > 0,
  isCloudinaryConfigured:
    parsed.data.CLOUDINARY_CLOUD_NAME.length > 0 &&
    parsed.data.CLOUDINARY_API_KEY.length > 0 &&
    parsed.data.CLOUDINARY_API_SECRET.length > 0,
  isPaystackConfigured: parsed.data.PAYSTACK_SECRET_KEY.length > 0,
  isEmailConfigured:
    parsed.data.SMTP_HOST.length > 0 &&
    parsed.data.SMTP_USER.length > 0 &&
    parsed.data.SMTP_PASSWORD.length > 0,
} as const
