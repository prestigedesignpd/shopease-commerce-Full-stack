import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/environment'
import { paymentController } from './controllers/payment.controller'
import { errorHandler, notFoundHandler } from './middleware/error.middleware'
import { generalLimiter } from './middleware/rateLimit.middleware'
import { accountRouter } from './routes/account.routes'
import { adminAuthRouter } from './routes/adminAuth.routes'
import { adminCatalogRouter } from './routes/adminCatalog.routes'
import { adminOperationsRouter } from './routes/adminOperations.routes'
import { authRouter } from './routes/auth.routes'
import { categoryRouter } from './routes/category.routes'
import { cartRouter } from './routes/cart.routes'
import { orderRouter } from './routes/order.routes'
import { paymentRouter } from './routes/payment.routes'
import { productRouter } from './routes/product.routes'
import { shipmentRouter } from './routes/shipment.routes'
import { storefrontRouter } from './routes/storefront.routes'
import { supportRouter } from './routes/support.routes'
import { sendSuccess } from './utils/apiResponse'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', 1)

  // Security headers
  app.use(
    helmet({
      frameguard: { action: 'deny' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hsts: env.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
    })
  )

  // Strict CORS allow-list (required for HTTP-only credentialed cookies)
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true) // curl / server-to-server
        if (env.allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        return callback(new Error('Origin not allowed by CORS'))
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  )

  app.use(cookieParser())
  app.use('/api', generalLimiter)

  // Paystack webhook MUST be mounted with express.raw BEFORE express.json()
  // so HMAC-SHA512 signature verification checks the exact raw request body.
  app.post(
    '/api/payments/webhooks/paystack',
    express.raw({ type: 'application/json' }),
    paymentController.paystackWebhook
  )

  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: true, limit: '1mb' }))

  // Root status endpoint
  app.get('/', (_req, res) => {
    sendSuccess(res, {
      status: 'ok',
      service: 'shopease-api',
      health: '/api/health',
      timestamp: new Date().toISOString(),
    })
  })

  // Health Check
  app.get('/api/health', (_req, res) => {
    sendSuccess(res, {
      status: 'ok',
      service: 'shopease-api',
      environment: env.NODE_ENV,
      database: 'supabase-postgres',
      integrations: {
        supabaseConfigured: env.isSupabaseConfigured,
        paystackConfigured: env.isPaystackConfigured,
        cloudinaryConfigured: env.isCloudinaryConfigured,
        emailConfigured: env.isEmailConfigured,
      },
      timestamp: new Date().toISOString(),
    })
  })

  // Phase 2: Auth & Account Routes
  app.use('/api/auth', authRouter)
  app.use('/api/account', accountRouter)
  app.use('/api/admin/auth', adminAuthRouter)

  // Phase 3: Storefront, Catalog & Admin Catalog Routes
  app.use('/api/storefront', storefrontRouter)
  app.use('/api/products', productRouter)
  app.use('/api/categories', categoryRouter)
  app.use('/api/admin', adminCatalogRouter)

  // Phase 4: Cart, Orders, Paystack Payments & Shipment Tracking
  app.use('/api/cart', cartRouter)
  app.use('/api/orders', orderRouter)
  app.use('/api/payments', paymentRouter)
  app.use('/api/shipments', shipmentRouter)

  // Phase 5: Support & Admin Operations / Analytics
  app.use('/api/support', supportRouter)
  app.use('/api/admin', adminOperationsRouter)

  // Centralized 404 & Error Handlers
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
