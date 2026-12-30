import { Router } from 'express'
import { productController } from '../controllers/product.controller'
import { validateRequest } from '../middleware/validate.middleware'
import { operationsService } from '../services/operations.service'
import { sendSuccess } from '../utils/apiResponse'
import { uuidParamSchema } from '../validators/operations.validator'

export const storefrontRouter = Router()

storefrontRouter.get('/homepage', productController.homepage)

storefrontRouter.post(
  '/banners/:id/click',
  validateRequest({ params: uuidParamSchema }),
  async (req, res, next) => {
    try {
      const result = await operationsService.trackBannerClick(String(req.params.id))
      sendSuccess(res, result)
    } catch (err) {
      next(err)
    }
  }
)
