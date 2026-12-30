import type { NextFunction, Request, Response } from 'express'
import type { AdminRequest } from '../middleware/admin.middleware'
import type { AuthenticatedRequest } from '../middleware/auth.middleware'
import { authService } from '../services/auth.service'
import { sendSuccess } from '../utils/apiResponse'
import {
  clearAdminAuthCookie,
  clearCustomerAuthCookie,
  setAdminAuthCookie,
  setCustomerAuthCookie,
} from '../utils/cookies'

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { user, token } = await authService.registerCustomer(req.body)
      setCustomerAuthCookie(res, token)
      sendSuccess(res, { user }, 201, 'Account created successfully.')
    } catch (err) {
      next(err)
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { user, token } = await authService.loginCustomer(req.body)
      setCustomerAuthCookie(res, token)
      sendSuccess(res, { user }, 200, 'Signed in successfully.')
    } catch (err) {
      next(err)
    }
  },

  async logout(_req: Request, res: Response) {
    clearCustomerAuthCookie(res)
    sendSuccess(res, { loggedOut: true }, 200, 'Signed out.')
  },

  async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getCustomerById(req.user!.sub)
      sendSuccess(res, { user })
    } catch (err) {
      next(err)
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.requestPasswordReset(req.body.email)
      sendSuccess(
        res,
        { requested: true },
        200,
        'If an account exists for that email, a password reset link has been sent.'
      )
    } catch (err) {
      next(err)
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.resetPassword(req.body.token, req.body.newPassword)
      sendSuccess(res, { reset: true }, 200, 'Password reset successfully. You can now sign in.')
    } catch (err) {
      next(err)
    }
  },

  async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.verifyEmail(req.body.token)
      sendSuccess(res, { verified: true }, 200, 'Email verified successfully.')
    } catch (err) {
      next(err)
    }
  },

  async resendVerification(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await authService.resendVerificationEmail(req.user!.sub)
      sendSuccess(
        res,
        result,
        200,
        'alreadyVerified' in result
          ? 'Your email is already verified.'
          : 'Verification email sent.'
      )
    } catch (err) {
      next(err)
    }
  },

  async adminLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const { admin, token } = await authService.loginAdmin(req.body)
      setAdminAuthCookie(res, token)
      sendSuccess(res, { admin }, 200, 'Admin signed in successfully.')
    } catch (err) {
      next(err)
    }
  },

  async adminLogout(_req: Request, res: Response) {
    clearAdminAuthCookie(res)
    sendSuccess(res, { loggedOut: true }, 200, 'Admin signed out.')
  },

  async adminMe(req: AdminRequest, res: Response, next: NextFunction) {
    try {
      const admin = await authService.getAdminById(req.admin!.sub)
      sendSuccess(res, { admin })
    } catch (err) {
      next(err)
    }
  },
}
