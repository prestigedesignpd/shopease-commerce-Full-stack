import { Router } from 'express'
import { paymentController } from '../controllers/payment.controller'
import { requireCustomerAuth } from '../middleware/auth.middleware'
import { sensitiveLimiter } from '../middleware/rateLimit.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  initializePaymentSchema,
  verifyPaymentParamSchema,
} from '../validators/order.validator'

export const paymentRouter = Router()

paymentRouter.post(
  '/paystack/initialize',
  sensitiveLimiter,
  requireCustomerAuth,
  validateRequest({ body: initializePaymentSchema }),
  paymentController.initialize
)
paymentRouter.get(
  '/paystack/verify/:reference',
  sensitiveLimiter,
  requireCustomerAuth,
  validateRequest({ params: verifyPaymentParamSchema }),
  paymentController.verify
)
