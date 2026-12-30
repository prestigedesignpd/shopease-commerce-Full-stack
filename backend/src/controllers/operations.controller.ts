import type { NextFunction, Request, Response } from 'express'
import type { AdminRequest } from '../middleware/admin.middleware'
import { emailService } from '../services/email.service'
import { operationsService } from '../services/operations.service'
import { sendSuccess } from '../utils/apiResponse'

export const operationsController = {
  async dashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const period = typeof req.query.period === 'string' ? req.query.period : '30d'
      const overview = await operationsService.getDashboardOverview(period)
      sendSuccess(res, overview)
    } catch (err) {
      next(err)
    }
  },

  async sidebarCounts(_req: Request, res: Response, next: NextFunction) {
    try {
      const counts = await operationsService.getSidebarCounts()
      sendSuccess(res, counts)
    } catch (err) {
      next(err)
    }
  },

  async salesReport(_req: Request, res: Response, next: NextFunction) {
    try {
      const report = await operationsService.getSalesReport()
      sendSuccess(res, report)
    } catch (err) {
      next(err)
    }
  },

  async updateWarehouse(req: Request, res: Response, next: NextFunction) {
    try {
      const warehouse = await operationsService.updateWarehouse(String(req.params.id), req.body)
      sendSuccess(res, { warehouse }, 200, 'Warehouse updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteWarehouse(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await operationsService.deleteWarehouse(String(req.params.id))
      sendSuccess(res, result, 200, 'Warehouse deleted.')
    } catch (err) {
      next(err)
    }
  },

  async listInventoryMovements(_req: Request, res: Response, next: NextFunction) {
    try {
      const movements = await operationsService.listInventoryMovements()
      sendSuccess(res, { movements })
    } catch (err) {
      next(err)
    }
  },

  async getOrderById(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await operationsService.getAdminOrderById(String(req.params.id))
      sendSuccess(res, { order })
    } catch (err) {
      next(err)
    }
  },

  async getCustomerById(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await operationsService.getCustomerById(String(req.params.id))
      sendSuccess(res, data)
    } catch (err) {
      next(err)
    }
  },

  async updateCustomerStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await operationsService.updateCustomerStatus(
        String(req.params.id),
        Boolean(req.body?.isActive)
      )
      sendSuccess(res, { customer }, 200, 'Customer status updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteReview(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await operationsService.deleteReview(String(req.params.id))
      sendSuccess(res, result, 200, 'Review deleted.')
    } catch (err) {
      next(err)
    }
  },

  async updateCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await operationsService.updateCoupon(String(req.params.id), req.body)
      sendSuccess(res, { coupon }, 200, 'Coupon updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await operationsService.deleteCoupon(String(req.params.id))
      sendSuccess(res, result, 200, 'Coupon deleted.')
    } catch (err) {
      next(err)
    }
  },

  async updatePromotion(req: Request, res: Response, next: NextFunction) {
    try {
      const promotion = await operationsService.updatePromotion(String(req.params.id), req.body)
      sendSuccess(res, { promotion }, 200, 'Promotion updated.')
    } catch (err) {
      next(err)
    }
  },

  async deletePromotion(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await operationsService.deletePromotion(String(req.params.id))
      sendSuccess(res, result, 200, 'Promotion deleted.')
    } catch (err) {
      next(err)
    }
  },

  async deleteAdminUser(req: AdminRequest, res: Response, next: NextFunction) {
    try {
      const result = await operationsService.deleteAdminUser(String(req.params.id), req.admin?.sub)
      sendSuccess(res, result, 200, 'Admin user deleted.')
    } catch (err) {
      next(err)
    }
  },

  async listReturns(_req: Request, res: Response, next: NextFunction) {
    try {
      const returns = await operationsService.listReturnRequests()
      sendSuccess(res, { returns })
    } catch (err) {
      next(err)
    }
  },

  async updateReturnStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await operationsService.updateReturnStatus(
        String(req.params.id),
        String(req.body?.status)
      )
      sendSuccess(res, { returnRequest: record }, 200, 'Return request updated.')
    } catch (err) {
      next(err)
    }
  },

  async listWarehouses(_req: Request, res: Response, next: NextFunction) {
    try {
      const warehouses = await operationsService.listWarehouses()
      sendSuccess(res, { warehouses })
    } catch (err) {
      next(err)
    }
  },

  async createWarehouse(req: Request, res: Response, next: NextFunction) {
    try {
      const warehouse = await operationsService.createWarehouse(req.body)
      sendSuccess(res, { warehouse }, 201, 'Warehouse created.')
    } catch (err) {
      next(err)
    }
  },

  async listInventory(_req: Request, res: Response, next: NextFunction) {
    try {
      const inventory = await operationsService.listInventory()
      sendSuccess(res, { inventory })
    } catch (err) {
      next(err)
    }
  },

  async adjustInventory(req: AdminRequest, res: Response, next: NextFunction) {
    try {
      const record = await operationsService.adjustInventory(req.admin!.sub, req.body)
      sendSuccess(res, { inventory: record }, 200, 'Inventory adjusted.')
    } catch (err) {
      next(err)
    }
  },

  async listOrders(_req: Request, res: Response, next: NextFunction) {
    try {
      const orders = await operationsService.listAdminOrders()
      sendSuccess(res, { orders })
    } catch (err) {
      next(err)
    }
  },

  async updateOrderStatus(req: AdminRequest, res: Response, next: NextFunction) {
    try {
      const order = await operationsService.updateAdminOrderStatus(
        req.admin!.sub,
        String(req.params.id),
        req.body.status,
        req.body.note
      )
      sendSuccess(res, { order }, 200, 'Order status updated.')
    } catch (err) {
      next(err)
    }
  },

  async listShipments(_req: Request, res: Response, next: NextFunction) {
    try {
      const shipments = await operationsService.listShipments()
      sendSuccess(res, { shipments })
    } catch (err) {
      next(err)
    }
  },

  async createShipment(req: Request, res: Response, next: NextFunction) {
    try {
      const shipment = await operationsService.createShipment(req.body)
      sendSuccess(res, { shipment }, 201, 'Shipment created.')
    } catch (err) {
      next(err)
    }
  },

  async updateShipmentStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const shipment = await operationsService.updateShipmentStatus(
        String(req.params.id),
        req.body.status,
        req.body.note,
        req.body.location
      )
      sendSuccess(res, { shipment }, 200, 'Shipment status updated.')
    } catch (err) {
      next(err)
    }
  },

  async addAllocation(req: Request, res: Response, next: NextFunction) {
    try {
      const allocation = await operationsService.addShipmentAllocation(
        String(req.params.id),
        req.body.orderItemId,
        req.body.allocatedQuantity
      )
      sendSuccess(res, { allocation }, 201, 'Item allocated to shipment.')
    } catch (err) {
      next(err)
    }
  },

  async listCustomers(_req: Request, res: Response, next: NextFunction) {
    try {
      const customers = await operationsService.listCustomers()
      sendSuccess(res, { customers })
    } catch (err) {
      next(err)
    }
  },

  async listReviews(_req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await operationsService.listAdminReviews()
      sendSuccess(res, { reviews })
    } catch (err) {
      next(err)
    }
  },

  async moderateReview(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await operationsService.moderateReview(String(req.params.id), req.body)
      sendSuccess(res, { review }, 200, 'Review updated.')
    } catch (err) {
      next(err)
    }
  },

  async listCoupons(_req: Request, res: Response, next: NextFunction) {
    try {
      const coupons = await operationsService.listCoupons()
      sendSuccess(res, { coupons })
    } catch (err) {
      next(err)
    }
  },

  async createCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await operationsService.createCoupon(req.body)
      sendSuccess(res, { coupon }, 201, 'Coupon created.')
    } catch (err) {
      next(err)
    }
  },

  async listPromotions(_req: Request, res: Response, next: NextFunction) {
    try {
      const promotions = await operationsService.listPromotions()
      sendSuccess(res, { promotions })
    } catch (err) {
      next(err)
    }
  },

  async createPromotion(req: Request, res: Response, next: NextFunction) {
    try {
      const promotion = await operationsService.createPromotion(req.body)
      sendSuccess(res, { promotion }, 201, 'Promotion created.')
    } catch (err) {
      next(err)
    }
  },

  async listAdminUsers(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await operationsService.listAdminUsers()
      sendSuccess(res, { users })
    } catch (err) {
      next(err)
    }
  },

  async createAdminUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await operationsService.createAdminUser(req.body)
      sendSuccess(res, { user }, 201, 'Admin user created.')
    } catch (err) {
      next(err)
    }
  },

  async updateAdminRole(req: AdminRequest, res: Response, next: NextFunction) {
    try {
      const user = await operationsService.updateAdminUserRole(
        String(req.params.id),
        req.body,
        req.admin?.sub
      )
      sendSuccess(res, { user }, 200, 'Admin user updated.')
    } catch (err) {
      next(err)
    }
  },

  async updateAdminPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await operationsService.updateAdminUserPassword(
        String(req.params.id),
        String(req.body.newPassword)
      )
      sendSuccess(res, { user }, 200, 'Admin password updated.')
    } catch (err) {
      next(err)
    }
  },

  async listSettings(_req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await operationsService.listSettings()
      sendSuccess(res, { settings })
    } catch (err) {
      next(err)
    }
  },

  async upsertSetting(req: AdminRequest, res: Response, next: NextFunction) {
    try {
      const setting = await operationsService.upsertSetting(
        req.admin!.sub,
        req.body.key,
        req.body.value
      )
      sendSuccess(res, { setting }, 200, 'Setting saved.')
    } catch (err) {
      next(err)
    }
  },

  async sendOrderInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await operationsService.sendOrderInvoice(String(req.params.id))
      sendSuccess(res, result, 200, 'Invoice emailed to customer.')
    } catch (err) {
      next(err)
    }
  },

  async listSupportTickets(_req: Request, res: Response, next: NextFunction) {
    try {
      const tickets = await operationsService.listSupportTickets()
      sendSuccess(res, { tickets })
    } catch (err) {
      next(err)
    }
  },

  async updateSupportTicketStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const ticket = await operationsService.updateSupportTicketStatus(
        String(req.params.id),
        String(req.body.status)
      )
      sendSuccess(res, { ticket }, 200, 'Support ticket updated.')
    } catch (err) {
      next(err)
    }
  },

  async sendTestEmail(req: Request, res: Response, next: NextFunction) {
    try {
      if (!emailService.isConfigured()) {
        sendSuccess(res, { sent: false, configured: false }, 200, 'SMTP is not configured.')
        return
      }
      const result = await emailService.sendAdminTestEmail(String(req.body.to))
      sendSuccess(
        res,
        result,
        result.sent ? 200 : 502,
        result.sent ? 'Test email sent successfully.' : 'Failed to deliver test email.'
      )
    } catch (err) {
      next(err)
    }
  },
}
