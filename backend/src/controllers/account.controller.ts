import type { NextFunction, Response } from 'express'
import { AppError } from '../middleware/error.middleware'
import type { AuthenticatedRequest } from '../middleware/auth.middleware'
import { accountService } from '../services/account.service'
import { authService } from '../services/auth.service'
import { sendSuccess } from '../utils/apiResponse'

export const accountController = {
  async getOverview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const overview = await accountService.getOverview(req.user!.sub)
      sendSuccess(res, overview)
    } catch (err) {
      next(err)
    }
  },

  async uploadAvatar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, 'Please attach an image under the "avatar" field.', 'FILE_REQUIRED')
      }
      const user = await accountService.uploadAvatar(req.user!.sub, req.file.buffer)
      sendSuccess(res, { user }, 200, 'Profile photo updated.')
    } catch (err) {
      next(err)
    }
  },

  async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const currentPassword = String(req.body?.currentPassword ?? '')
      const newPassword = String(req.body?.newPassword ?? '')
      if (newPassword.length < 8) {
        throw new AppError(400, 'New password must be at least 8 characters.', 'WEAK_PASSWORD')
      }
      const result = await accountService.changePassword(
        req.user!.sub,
        currentPassword,
        newPassword
      )
      sendSuccess(res, result, 200, 'Password updated successfully.')
    } catch (err) {
      next(err)
    }
  },

  async listReturns(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const returns = await accountService.listCustomerReturns(req.user!.sub)
      sendSuccess(res, { returns })
    } catch (err) {
      next(err)
    }
  },

  async listTransactions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const transactions = await accountService.listPaymentTransactions(req.user!.sub)
      sendSuccess(res, { transactions })
    } catch (err) {
      next(err)
    }
  },

  async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getCustomerById(req.user!.sub)
      sendSuccess(res, { user })
    } catch (err) {
      next(err)
    }
  },

  async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await accountService.updateProfile(req.user!.sub, req.body)
      sendSuccess(res, { user }, 200, 'Profile updated.')
    } catch (err) {
      next(err)
    }
  },

  async listAddresses(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const addresses = await accountService.listAddresses(req.user!.sub)
      sendSuccess(res, { addresses })
    } catch (err) {
      next(err)
    }
  },

  async createAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await accountService.createAddress(req.user!.sub, req.body)
      sendSuccess(res, { address }, 201, 'Address saved.')
    } catch (err) {
      next(err)
    }
  },

  async updateAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await accountService.updateAddress(
        req.user!.sub,
        String(req.params.id),
        req.body
      )
      sendSuccess(res, { address }, 200, 'Address updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await accountService.deleteAddress(
        req.user!.sub,
        String(req.params.id)
      )
      sendSuccess(res, result, 200, 'Address deleted.')
    } catch (err) {
      next(err)
    }
  },

  async setDefaultAddress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const address = await accountService.updateAddress(
        req.user!.sub,
        String(req.params.id),
        { isDefault: true }
      )
      sendSuccess(res, { address }, 200, 'Default address updated.')
    } catch (err) {
      next(err)
    }
  },
}
