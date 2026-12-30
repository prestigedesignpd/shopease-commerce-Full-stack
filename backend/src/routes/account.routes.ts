import { Router } from 'express'
import { accountController } from '../controllers/account.controller'
import { engagementController } from '../controllers/engagement.controller'
import { requireCustomerAuth } from '../middleware/auth.middleware'
import { sensitiveLimiter } from '../middleware/rateLimit.middleware'
import { imageUpload } from '../middleware/upload.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  addressIdParamSchema,
  createAddressSchema,
  updateAddressSchema,
  updateProfileSchema,
} from '../validators/auth.validator'
import {
  notificationIdParamSchema,
  reviewIdParamSchema,
  updateReviewSchema,
  wishlistProductParamSchema,
} from '../validators/engagement.validator'

export const accountRouter = Router()

accountRouter.use(requireCustomerAuth)

accountRouter.get('/overview', accountController.getOverview)
accountRouter.get('/profile', accountController.getProfile)
accountRouter.patch('/profile', validateRequest({ body: updateProfileSchema }), accountController.updateProfile)
accountRouter.post('/profile/avatar', imageUpload.single('avatar'), accountController.uploadAvatar)
accountRouter.post('/change-password', sensitiveLimiter, accountController.changePassword)
accountRouter.get('/returns', accountController.listReturns)
accountRouter.get('/payment-transactions', accountController.listTransactions)

accountRouter.get('/addresses', accountController.listAddresses)
accountRouter.post('/addresses', validateRequest({ body: createAddressSchema }), accountController.createAddress)
accountRouter.patch(
  '/addresses/:id',
  validateRequest({ params: addressIdParamSchema, body: updateAddressSchema }),
  accountController.updateAddress
)
accountRouter.delete(
  '/addresses/:id',
  validateRequest({ params: addressIdParamSchema }),
  accountController.deleteAddress
)
accountRouter.post(
  '/addresses/:id/default',
  validateRequest({ params: addressIdParamSchema }),
  accountController.setDefaultAddress
)

// Wishlist
accountRouter.get('/wishlist', engagementController.listWishlist)
accountRouter.post(
  '/wishlist/:productId',
  validateRequest({ params: wishlistProductParamSchema }),
  engagementController.addToWishlist
)
accountRouter.delete(
  '/wishlist/:productId',
  validateRequest({ params: wishlistProductParamSchema }),
  engagementController.removeFromWishlist
)

// Notifications
accountRouter.get('/notifications', engagementController.listNotifications)
accountRouter.patch(
  '/notifications/:id/read',
  validateRequest({ params: notificationIdParamSchema }),
  engagementController.markRead
)
accountRouter.post('/notifications/read-all', engagementController.markAllRead)
accountRouter.delete('/notifications', engagementController.clearNotifications)

// Customer Reviews
accountRouter.get('/reviews', engagementController.listUserReviews)
accountRouter.patch(
  '/reviews/:id',
  validateRequest({ params: reviewIdParamSchema, body: updateReviewSchema }),
  engagementController.updateUserReview
)
accountRouter.delete(
  '/reviews/:id',
  validateRequest({ params: reviewIdParamSchema }),
  engagementController.deleteUserReview
)
