import type { Response } from 'express'

export interface ApiMeta {
  page?: number
  pageSize?: number
  total?: number
  totalPages?: number
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  message?: string,
  meta?: ApiMeta
): Response {
  return res.status(statusCode).json({
    success: true,
    data,
    ...(message ? { message } : {}),
    ...(meta ? { meta } : {}),
  })
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  code?: string,
  details?: Record<string, string[]>
): Response {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(code ? { code } : {}),
    ...(details ? { details } : {}),
  })
}
