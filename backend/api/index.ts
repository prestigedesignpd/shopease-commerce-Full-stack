import type { Request, Response } from 'express'

let handler: ((req: Request, res: Response) => unknown) | null = null
let bootError: string | null = null

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createApp } = require('../src/app') as {
    createApp: () => (req: Request, res: Response) => unknown
  }
  handler = createApp()
} catch (err) {
  bootError = err instanceof Error ? err.message : 'Server initialization failed'
  console.error('[ShopEase Vercel Boot Error]', bootError)
}

export default function vercelHandler(req: Request, res: Response) {
  if (bootError || !handler) {
    res.status(500).json({
      success: false,
      code: 'SERVER_BOOT_ERROR',
      message: bootError || 'Express app failed to initialize.',
    })
    return
  }
  return handler(req, res)
}
