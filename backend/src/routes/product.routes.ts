import { Router } from 'express'
import { engagementController } from '../controllers/engagement.controller'
import { productController } from '../controllers/product.controller'
import { requireCustomerAuth } from '../middleware/auth.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import { productQuerySchema, slugParamSchema } from '../validators/catalog.validator'
import { createReviewSchema, productIdParamSchema } from '../validators/engagement.validator'

export const productRouter = Router()

productRouter.get('/', validateRequest({ query: productQuerySchema }), productController.list)
productRouter.get('/facets', productController.facets)
productRouter.get(
  '/:productId/reviews',
  validateRequest({ params: productIdParamSchema }),
  engagementController.listProductReviews
)
productRouter.post(
  '/:productId/reviews',
  requireCustomerAuth,
  validateRequest({ params: productIdParamSchema, body: createReviewSchema }),
  engagementController.createProductReview
)
productRouter.get(
  '/:slug/related',
  validateRequest({ params: slugParamSchema }),
  productController.related
)
productRouter.get('/:slug', validateRequest({ params: slugParamSchema }), productController.getBySlug)
