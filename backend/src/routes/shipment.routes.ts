import { Router } from 'express'
import { orderController } from '../controllers/order.controller'
import { sensitiveLimiter } from '../middleware/rateLimit.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import { trackShipmentParamSchema } from '../validators/order.validator'

export const shipmentRouter = Router()

shipmentRouter.get(
  '/track/:ref',
  sensitiveLimiter,
  validateRequest({ params: trackShipmentParamSchema }),
  orderController.trackPublic
)
