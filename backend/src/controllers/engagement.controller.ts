import type { NextFunction, Request, Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.middleware'
import { engagementService } from '../services/engagement.service'
import { sendSuccess } from '../utils/apiResponse'

export const engagementController = {
  async listWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const items = await engagementService.listWishlist(req.user!.sub)
      sendSuccess(res, { items })
    } catch (err) {
      next(err)
    }
  },

  async addToWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const item = await engagementService.addToWishlist(req.user!.sub, String(req.params.productId))
      sendSuccess(res, { item }, 201, 'Added to wishlist.')
    } catch (err) {
      next(err)
    }
  },

  async removeFromWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await engagementService.removeFromWishlist(req.user!.sub, String(req.params.productId))
      sendSuccess(res, result, 200, 'Removed from wishlist.')
    } catch (err) {
      next(err)
    }
  },

  async listNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const notifications = await engagementService.listNotifications(req.user!.sub)
      sendSuccess(res, { notifications })
    } catch (err) {
      next(err)
    }
  },

  async markRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const notification = await engagementService.markNotificationRead(req.user!.sub, String(req.params.id))
      sendSuccess(res, { notification })
    } catch (err) {
      next(err)
    }
  },

  async markAllRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await engagementService.markAllNotificationsRead(req.user!.sub)
      sendSuccess(res, result, 200, 'All notifications marked as read.')
    } catch (err) {
      next(err)
    }
  },

  async clearNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await engagementService.clearNotifications(req.user!.sub)
      sendSuccess(res, result, 200, 'Notifications cleared.')
    } catch (err) {
      next(err)
    }
  },

  async listProductReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await engagementService.listProductReviews(String(req.params.productId))
      sendSuccess(res, { reviews })
    } catch (err) {
      next(err)
    }
  },

  async createProductReview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const review = await engagementService.createReview(
        req.user!.sub,
        String(req.params.productId),
        req.body
      )
      sendSuccess(res, { review }, 201, 'Review submitted for moderation.')
    } catch (err) {
      next(err)
    }
  },

  async listUserReviews(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const reviews = await engagementService.listUserReviews(req.user!.sub)
      sendSuccess(res, { reviews })
    } catch (err) {
      next(err)
    }
  },

  async updateUserReview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const review = await engagementService.updateUserReview(
        req.user!.sub,
        String(req.params.id),
        req.body
      )
      sendSuccess(res, { review }, 200, 'Review updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteUserReview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await engagementService.deleteUserReview(req.user!.sub, String(req.params.id))
      sendSuccess(res, result, 200, 'Review deleted.')
    } catch (err) {
      next(err)
    }
  },
}
