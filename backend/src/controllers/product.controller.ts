import type { NextFunction, Request, Response } from 'express'
import { catalogService } from '../services/catalog.service'
import { sendSuccess } from '../utils/apiResponse'

export const productController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { items, meta } = await catalogService.listProducts(req.query as Record<string, unknown>)
      sendSuccess(res, { items }, 200, undefined, meta)
    } catch (err) {
      next(err)
    }
  },

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await catalogService.getProductBySlug(String(req.params.slug))
      sendSuccess(res, { product })
    } catch (err) {
      next(err)
    }
  },

  async facets(_req: Request, res: Response, next: NextFunction) {
    try {
      const facets = await catalogService.getPublicFacets()
      sendSuccess(res, facets)
    } catch (err) {
      next(err)
    }
  },

  async related(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await catalogService.getRelatedProducts(String(req.params.slug))
      sendSuccess(res, data)
    } catch (err) {
      next(err)
    }
  },

  async homepage(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await catalogService.getHomepagePayload()
      sendSuccess(res, data)
    } catch (err) {
      next(err)
    }
  },
}
