import { Router } from 'express'
import { supportController } from '../controllers/support.controller'
import { sensitiveLimiter } from '../middleware/rateLimit.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  shippingEstimateSchema,
  supportTicketSchema,
} from '../validators/operations.validator'

export const supportRouter = Router()

supportRouter.get('/faqs', supportController.listFaqs)
supportRouter.post(
  '/tickets',
  sensitiveLimiter,
  validateRequest({ body: supportTicketSchema }),
  supportController.createTicket
)
supportRouter.post(
  '/shipping-estimate',
  validateRequest({ body: shippingEstimateSchema }),
  supportController.estimateShipping
)
