import { Router } from 'express'
import { authController } from '../controllers/auth.controller'
import { requireAdminAuth } from '../middleware/admin.middleware'
import { authLimiter } from '../middleware/rateLimit.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import { adminLoginSchema } from '../validators/auth.validator'

export const adminAuthRouter = Router()

adminAuthRouter.post('/login', authLimiter, validateRequest({ body: adminLoginSchema }), authController.adminLogin)
adminAuthRouter.post('/logout', authController.adminLogout)
adminAuthRouter.get('/me', requireAdminAuth, authController.adminMe)
