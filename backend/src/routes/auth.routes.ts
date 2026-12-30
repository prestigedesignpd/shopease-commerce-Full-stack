import { Router } from 'express'
import { authController } from '../controllers/auth.controller'
import { requireCustomerAuth } from '../middleware/auth.middleware'
import { authLimiter } from '../middleware/rateLimit.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.validator'

export const authRouter = Router()

authRouter.post('/register', authLimiter, validateRequest({ body: registerSchema }), authController.register)
authRouter.post('/login', authLimiter, validateRequest({ body: loginSchema }), authController.login)
authRouter.post('/logout', authController.logout)
authRouter.get('/me', requireCustomerAuth, authController.me)
authRouter.post(
  '/forgot-password',
  authLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  authController.forgotPassword
)
authRouter.post(
  '/reset-password',
  authLimiter,
  validateRequest({ body: resetPasswordSchema }),
  authController.resetPassword
)
authRouter.post(
  '/verify-email',
  authLimiter,
  validateRequest({ body: verifyEmailSchema }),
  authController.verifyEmail
)
authRouter.post(
  '/resend-verification',
  authLimiter,
  requireCustomerAuth,
  authController.resendVerification
)
