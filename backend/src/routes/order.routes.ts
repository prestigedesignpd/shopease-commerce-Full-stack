import { Router } from 'express'
import { orderController } from '../controllers/order.controller'
import { requireCustomerAuth } from '../middleware/auth.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  createOrderSchema,
  orderNumberParamSchema,
  returnRequestSchema,
} from '../validators/order.validator'

export const orderRouter = Router()

orderRouter.use(requireCustomerAuth)

orderRouter.get('/', orderController.list)
orderRouter.post('/', validateRequest({ body: createOrderSchema }), orderController.create)
orderRouter.get('/:orderNumber', validateRequest({ params: orderNumberParamSchema }), orderController.getByNumber)
orderRouter.post('/:orderNumber/cancel', validateRequest({ params: orderNumberParamSchema }), orderController.cancel)
orderRouter.post(
  '/:orderNumber/returns',
  validateRequest({ params: orderNumberParamSchema, body: returnRequestSchema }),
  orderController.createReturn
)
