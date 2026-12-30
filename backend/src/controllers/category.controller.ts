import type { NextFunction, Request, Response } from 'express'
import { catalogService } from '../services/catalog.service'
import { sendSuccess } from '../utils/apiResponse'

export const categoryController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await catalogService.listCategories(true)
      sendSuccess(res, { categories })
    } catch (err) {
      next(err)
    }
  },
}
