import type { NextFunction, Request, Response } from 'express'
import type { ZodTypeAny } from 'zod'
import { sendError } from '../utils/apiResponse'

interface ValidationTargets {
  body?: ZodTypeAny
  query?: ZodTypeAny
  params?: ZodTypeAny
}

export function validateRequest(schemas: ValidationTargets) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const details: Record<string, string[]> = {}

    for (const key of ['body', 'query', 'params'] as const) {
      const schema = schemas[key]
      if (!schema) continue
      const parsed = schema.safeParse(req[key])
      if (!parsed.success) {
        const fieldErrors = parsed.error.flatten().fieldErrors
        for (const [field, messages] of Object.entries(fieldErrors)) {
          if (Array.isArray(messages) && messages.length > 0) {
            details[`${key}.${field}`] = messages.map(String)
          }
        }
      } else if (key === 'query') {
        // Express 5 defines `req.query` as a getter-only property on IncomingMessage.
        Object.defineProperty(req, 'query', {
          value: parsed.data,
          writable: true,
          configurable: true,
          enumerable: true,
        })
      } else {
        ;(req as unknown as Record<string, unknown>)[key] = parsed.data
      }
    }

    if (Object.keys(details).length > 0) {
      sendError(res, 400, 'Validation failed', 'VALIDATION_ERROR', details)
      return
    }

    next()
  }
}
