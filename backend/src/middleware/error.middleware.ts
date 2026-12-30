import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/environment'
import { sendError } from '../utils/apiResponse'

export class AppError extends Error {
  public readonly statusCode: number
  public readonly code?: string
  public readonly details?: Record<string, string[]>

  constructor(
    statusCode: number,
    message: string,
    code?: string,
    details?: Record<string, string[]>
  ) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
    Object.setPrototypeOf(this, AppError.prototype)
  }
}

export function notFoundHandler(req: Request, res: Response): Response {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND')
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.code, err.details)
  }

  if (err instanceof Error && env.isDev) {
    console.error('[Error]', err.message)
  }

  return sendError(
    res,
    500,
    env.isProd ? 'Internal server error' : err instanceof Error ? err.message : 'Internal server error',
    'INTERNAL_ERROR'
  )
}
