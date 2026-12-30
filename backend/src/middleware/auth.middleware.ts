import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/environment'
import { sendError } from '../utils/apiResponse'

export interface CustomerTokenPayload {
  sub: string
  email: string
  type: 'customer'
}

export interface AuthenticatedRequest extends Request {
  user?: CustomerTokenPayload
}

export const CUSTOMER_COOKIE_NAME = 'se_session'

export function requireCustomerAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token =
    (req.cookies?.[CUSTOMER_COOKIE_NAME] as string | undefined) ??
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : undefined)

  if (!token) {
    sendError(res, 401, 'Authentication required', 'UNAUTHORIZED')
    return
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as CustomerTokenPayload
    if (decoded.type !== 'customer') {
      sendError(res, 401, 'Invalid session token', 'UNAUTHORIZED')
      return
    }
    req.user = decoded
    next()
  } catch {
    sendError(res, 401, 'Session expired or invalid', 'UNAUTHORIZED')
  }
}
