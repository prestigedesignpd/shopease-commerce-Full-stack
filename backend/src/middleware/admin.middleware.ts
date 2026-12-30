import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/environment'
import { sendError } from '../utils/apiResponse'

export type AdminRole =
  | 'super_admin'
  | 'manager'
  | 'operations'
  | 'support'
  | 'sales'
  | 'content'
  | 'marketing'
  | 'auditor'

export interface AdminTokenPayload {
  sub: string
  email: string
  role: AdminRole
  type: 'admin'
}

export interface AdminRequest extends Request {
  admin?: AdminTokenPayload
}

export const ADMIN_COOKIE_NAME = 'se_admin_session'

export function requireAdminAuth(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): void {
  const token =
    (req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined) ??
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : undefined)

  if (!token) {
    sendError(res, 401, 'Admin authentication required', 'UNAUTHORIZED')
    return
  }

  try {
    const decoded = jwt.verify(token, env.ADMIN_JWT_SECRET) as AdminTokenPayload
    if (decoded.type !== 'admin') {
      sendError(res, 401, 'Invalid admin session token', 'UNAUTHORIZED')
      return
    }
    req.admin = decoded
    next()
  } catch {
    sendError(res, 401, 'Admin session expired or invalid', 'UNAUTHORIZED')
  }
}

export function requireAdminRole(...allowedRoles: AdminRole[]) {
  return (req: AdminRequest, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      sendError(res, 401, 'Admin authentication required', 'UNAUTHORIZED')
      return
    }
    if (req.admin.role === 'super_admin' || allowedRoles.includes(req.admin.role)) {
      next()
      return
    }
    sendError(res, 403, 'Insufficient permissions for this action', 'FORBIDDEN')
  }
}
