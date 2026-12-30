import type { NextFunction, Request, Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.middleware'
import { orderService } from '../services/order.service'
import { paystackService } from '../services/paystack.service'
import { sendError, sendSuccess } from '../utils/apiResponse'

export const paymentController = {
  async initialize(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await orderService.initializeOrderPayment(
        req.user!.sub,
        req.user!.email,
        req.body.orderNumber,
        req.body.callbackUrl
      )
      sendSuccess(res, result, 200, 'Payment initialized.')
    } catch (err) {
      next(err)
    }
  },

  async verify(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await orderService.markPaymentVerified(String(req.params.reference))
      sendSuccess(res, result, 200, 'Payment verified.')
    } catch (err) {
      next(err)
    }
  },

  /**
   * Expects raw Buffer body (mounted with express.raw BEFORE express.json).
   */
  async paystackWebhook(req: Request, res: Response): Promise<Response> {
    const signature = req.headers['x-paystack-signature'] as string | undefined
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('')

    if (!paystackService.verifyWebhookSignature(rawBody, signature)) {
      return sendError(res, 401, 'Invalid Paystack webhook signature.', 'INVALID_SIGNATURE')
    }

    try {
      const event = JSON.parse(rawBody.toString('utf8')) as {
        event?: string
        data?: { id?: number | string; reference?: string }
      }

      if (event.event === 'charge.success' && event.data?.reference) {
        const eventId = event.data.id !== undefined ? String(event.data.id) : undefined
        await orderService.markPaymentVerified(event.data.reference, eventId)
      }

      return res.status(200).json({ received: true })
    } catch {
      return res.status(200).json({ received: true })
    }
  },
}
