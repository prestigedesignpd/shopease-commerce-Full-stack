import type { CookieOptions, Response } from 'express'
import { env } from '../config/environment'
import { ADMIN_COOKIE_NAME } from '../middleware/admin.middleware'
import { CUSTOMER_COOKIE_NAME } from '../middleware/auth.middleware'

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  // 'none' in production allows HTTP-only cookies across separate Vercel frontend/backend origins over HTTPS
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
  ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
}

export function setCustomerAuthCookie(res: Response, token: string): void {
  res.cookie(CUSTOMER_COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export function clearCustomerAuthCookie(res: Response): void {
  res.clearCookie(CUSTOMER_COOKIE_NAME, baseCookieOptions)
}

export function setAdminAuthCookie(res: Response, token: string): void {
  res.cookie(ADMIN_COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: 12 * 60 * 60 * 1000,
  })
}

export function clearAdminAuthCookie(res: Response): void {
  res.clearCookie(ADMIN_COOKIE_NAME, baseCookieOptions)
}
