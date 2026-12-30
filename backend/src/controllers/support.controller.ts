import type { NextFunction, Request, Response } from 'express'
import { operationsService } from '../services/operations.service'
import { sendSuccess } from '../utils/apiResponse'

export const supportController = {
  async listFaqs(_req: Request, res: Response, next: NextFunction) {
    try {
      const faqs = await operationsService.listFaqs()
      sendSuccess(res, { faqs })
    } catch (err) {
      next(err)
    }
  },

  async createTicket(req: Request, res: Response, next: NextFunction) {
    try {
      const ticket = await operationsService.createSupportTicket(req.body)
      sendSuccess(res, { ticket }, 201, 'Support ticket submitted.')
    } catch (err) {
      next(err)
    }
  },

  estimateShipping(req: Request, res: Response) {
    const estimate = operationsService.estimateShipping(
      req.body.zone,
      req.body.mode,
      req.body.weightKg
    )
    sendSuccess(res, { estimate })
  },
}
