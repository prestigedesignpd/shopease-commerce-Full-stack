import { Router } from 'express'
import { operationsController } from '../controllers/operations.controller'
import { requireAdminAuth, requireAdminRole } from '../middleware/admin.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  createAdminUserSchema,
  createCouponSchema,
  createPromotionSchema,
  createShipmentSchema,
  createWarehouseSchema,
  inventoryAdjustmentSchema,
  moderateReviewSchema,
  sendTestEmailSchema,
  shipmentAllocationSchema,
  updateAdminPasswordSchema,
  updateAdminRoleSchema,
  updateCustomerStatusSchema,
  updateOrderStatusSchema,
  updateReturnStatusSchema,
  updateSettingSchema,
  updateShipmentStatusSchema,
  updateSupportTicketStatusSchema,
  updateWarehouseSchema,
  uuidParamSchema,
} from '../validators/operations.validator'

export const adminOperationsRouter = Router()

adminOperationsRouter.use(requireAdminAuth)

// Dashboard, Sidebar Counts & Reports
adminOperationsRouter.get('/dashboard', operationsController.dashboard)
adminOperationsRouter.get('/sidebar-counts', operationsController.sidebarCounts)
adminOperationsRouter.get(
  '/reports',
  requireAdminRole('manager', 'auditor'),
  operationsController.dashboard
)
adminOperationsRouter.get(
  '/reports/overview',
  requireAdminRole('manager', 'auditor'),
  operationsController.dashboard
)
adminOperationsRouter.get(
  '/reports/sales',
  requireAdminRole('manager', 'auditor'),
  operationsController.salesReport
)

// Warehouses & Inventory
adminOperationsRouter.get('/warehouses', operationsController.listWarehouses)
adminOperationsRouter.post(
  '/warehouses',
  requireAdminRole('operations', 'manager'),
  validateRequest({ body: createWarehouseSchema }),
  operationsController.createWarehouse
)
adminOperationsRouter.patch(
  '/warehouses/:id',
  requireAdminRole('operations', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateWarehouseSchema }),
  operationsController.updateWarehouse
)
adminOperationsRouter.delete(
  '/warehouses/:id',
  requireAdminRole('manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.deleteWarehouse
)
adminOperationsRouter.get('/inventory', operationsController.listInventory)
adminOperationsRouter.get('/inventory/movements', operationsController.listInventoryMovements)
adminOperationsRouter.post(
  '/inventory/adjustments',
  requireAdminRole('operations', 'manager'),
  validateRequest({ body: inventoryAdjustmentSchema }),
  operationsController.adjustInventory
)

// Orders, Returns & Shipments
adminOperationsRouter.get('/orders', operationsController.listOrders)
adminOperationsRouter.get(
  '/orders/:id',
  validateRequest({ params: uuidParamSchema }),
  operationsController.getOrderById
)
adminOperationsRouter.patch(
  '/orders/:id/status',
  requireAdminRole('sales', 'operations', 'support', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateOrderStatusSchema }),
  operationsController.updateOrderStatus
)
adminOperationsRouter.post(
  '/orders/:id/send-invoice',
  requireAdminRole('sales', 'operations', 'support', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.sendOrderInvoice
)
adminOperationsRouter.get('/returns', operationsController.listReturns)
adminOperationsRouter.patch(
  '/returns/:id/status',
  requireAdminRole('support', 'operations', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateReturnStatusSchema }),
  operationsController.updateReturnStatus
)
adminOperationsRouter.get('/shipments', operationsController.listShipments)
adminOperationsRouter.post(
  '/shipments',
  requireAdminRole('operations', 'manager'),
  validateRequest({ body: createShipmentSchema }),
  operationsController.createShipment
)
adminOperationsRouter.patch(
  '/shipments/:id/status',
  requireAdminRole('operations', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateShipmentStatusSchema }),
  operationsController.updateShipmentStatus
)
adminOperationsRouter.post(
  '/shipments/:id/allocations',
  requireAdminRole('operations', 'manager'),
  validateRequest({ params: uuidParamSchema, body: shipmentAllocationSchema }),
  operationsController.addAllocation
)

// Customers & Reviews
adminOperationsRouter.get(
  '/customers',
  requireAdminRole('support', 'sales', 'manager'),
  operationsController.listCustomers
)
adminOperationsRouter.get(
  '/customers/:id',
  requireAdminRole('support', 'sales', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.getCustomerById
)
adminOperationsRouter.patch(
  '/customers/:id/status',
  requireAdminRole('support', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateCustomerStatusSchema }),
  operationsController.updateCustomerStatus
)
adminOperationsRouter.get('/reviews', operationsController.listReviews)
adminOperationsRouter.patch(
  '/reviews/:id/status',
  requireAdminRole('support', 'content', 'manager'),
  validateRequest({ params: uuidParamSchema, body: moderateReviewSchema }),
  operationsController.moderateReview
)
adminOperationsRouter.delete(
  '/reviews/:id',
  requireAdminRole('support', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.deleteReview
)

// Coupons & Promotions
adminOperationsRouter.get('/coupons', operationsController.listCoupons)
adminOperationsRouter.post(
  '/coupons',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ body: createCouponSchema }),
  operationsController.createCoupon
)
adminOperationsRouter.patch(
  '/coupons/:id',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.updateCoupon
)
adminOperationsRouter.delete(
  '/coupons/:id',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.deleteCoupon
)
adminOperationsRouter.get('/promotions', operationsController.listPromotions)
adminOperationsRouter.post(
  '/promotions',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ body: createPromotionSchema }),
  operationsController.createPromotion
)
adminOperationsRouter.patch(
  '/promotions/:id',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.updatePromotion
)
adminOperationsRouter.delete(
  '/promotions/:id',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.deletePromotion
)

// Admin Users & Settings (Super Admin only)
adminOperationsRouter.get('/users', requireAdminRole('super_admin'), operationsController.listAdminUsers)
adminOperationsRouter.post(
  '/users',
  requireAdminRole('super_admin'),
  validateRequest({ body: createAdminUserSchema }),
  operationsController.createAdminUser
)
adminOperationsRouter.patch(
  '/users/:id/role',
  requireAdminRole('super_admin'),
  validateRequest({ params: uuidParamSchema, body: updateAdminRoleSchema }),
  operationsController.updateAdminRole
)
adminOperationsRouter.patch(
  '/users/:id/password',
  requireAdminRole('super_admin'),
  validateRequest({ params: uuidParamSchema, body: updateAdminPasswordSchema }),
  operationsController.updateAdminPassword
)
adminOperationsRouter.delete(
  '/users/:id',
  requireAdminRole('super_admin'),
  validateRequest({ params: uuidParamSchema }),
  operationsController.deleteAdminUser
)
adminOperationsRouter.get('/settings', requireAdminRole('super_admin', 'manager'), operationsController.listSettings)
adminOperationsRouter.patch(
  '/settings',
  requireAdminRole('super_admin'),
  validateRequest({ body: updateSettingSchema }),
  operationsController.upsertSetting
)

// Support Tickets (Admin)
adminOperationsRouter.get(
  '/support/tickets',
  requireAdminRole('support', 'manager'),
  operationsController.listSupportTickets
)
adminOperationsRouter.patch(
  '/support/tickets/:id/status',
  requireAdminRole('support', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateSupportTicketStatusSchema }),
  operationsController.updateSupportTicketStatus
)

// SMTP Test Email (Super Admin only)
adminOperationsRouter.post(
  '/email/test',
  requireAdminRole('super_admin'),
  validateRequest({ body: sendTestEmailSchema }),
  operationsController.sendTestEmail
)
