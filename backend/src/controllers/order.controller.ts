import type { NextFunction, Request, Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.middleware'
import { orderService } from '../services/order.service'
import { sendSuccess } from '../utils/apiResponse'

export const orderController = {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await orderService.createOrder(req.user!.sub, req.body)
      sendSuccess(res, result, 201, 'Order created.')
    } catch (err) {
      next(err)
    }
  },

  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const orders = await orderService.listCustomerOrders(req.user!.sub)
      sendSuccess(res, { orders })
    } catch (err) {
      next(err)
    }
  },

  async getByNumber(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await orderService.getCustomerOrderByNumber(
        req.user!.sub,
        String(req.params.orderNumber)
      )
      sendSuccess(res, { order })
    } catch (err) {
      next(err)
    }
  },

  async cancel(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const order = await orderService.cancelCustomerOrder(
        req.user!.sub,
        String(req.params.orderNumber)
      )
      sendSuccess(res, { order }, 200, 'Order cancelled.')
    } catch (err) {
      next(err)
    }
  },

  async createReturn(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const returnRequest = await orderService.createReturnRequest(
        req.user!.sub,
        String(req.params.orderNumber),
        req.body
      )
      sendSuccess(res, { returnRequest }, 201, 'Return request submitted.')
    } catch (err) {
      next(err)
    }
  },

  async trackPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const tracking = await orderService.trackPublicShipment(String(req.params.ref))
      sendSuccess(res, { tracking })
    } catch (err) {
      next(err)
    }
  },
}
