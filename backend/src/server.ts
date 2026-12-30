import bcrypt from 'bcryptjs'
import { createApp } from './app'
import { env } from './config/environment'
import { getSupabaseClient } from './config/supabase'
import { emailService } from './services/email.service'

const app = createApp()

function maskHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).host
  } catch {
    return 'configured'
  }
}

function getPaystackMode(): string {
  if (!env.isPaystackConfigured) return 'NOT CONFIGURED'
  if (env.PAYSTACK_SECRET_KEY.startsWith('sk_live_')) return 'CONNECTED (LIVE MODE)'
  if (env.PAYSTACK_SECRET_KEY.startsWith('sk_test_')) return 'CONNECTED (TEST MODE)'
  return 'CONFIGURED'
}

async function syncSeedAdminFromEnv(): Promise<string> {
  const email = env.SEED_ADMIN_EMAIL.trim().toLowerCase()
  const password = env.SEED_ADMIN_PASSWORD
  if (!email || !password) return 'skipped (not set in .env)'
  if (password.length < 8) return 'skipped (SEED_ADMIN_PASSWORD must be 8+ chars)'
  if (env.isProd) return 'managed via database (auto-sync disabled in production)'

  try {
    const supabase = getSupabaseClient()
    const { data: existing } = await supabase
      .from('admin_users')
      .select('id, password_hash')
      .eq('email', email)
      .maybeSingle()

    if (!existing) {
      const passwordHash = await bcrypt.hash(password, 12)
      const { error } = await supabase.from('admin_users').insert({
        full_name: env.SEED_ADMIN_NAME.trim() || 'Super Admin',
        email,
        password_hash: passwordHash,
        role: 'super_admin',
        is_active: true,
      })
      if (error) return 'sync error'
      return 'initialized'
    }

    // Only re-hash & update if password in .env changed
    const unchanged = await bcrypt.compare(password, String(existing.password_hash))
    if (unchanged) {
      return 'synced'
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const { error } = await supabase
      .from('admin_users')
      .update({
        full_name: env.SEED_ADMIN_NAME.trim() || 'Super Admin',
        password_hash: passwordHash,
        role: 'super_admin',
        is_active: true,
      })
      .eq('id', existing.id)
    if (error) return 'sync error'
    return 'updated'
  } catch (err) {
    return `error (${err instanceof Error ? err.message : 'unknown'})`
  }
}

async function runStartupDiagnostics() {
  const line = '============================================================'
  console.log(`\n${line}`)
  console.log('  SHOPEASE BACKEND API — STARTUP STATUS')
  console.log(line)
  console.log(`  URL          : http://localhost:${env.PORT}/api`)
  console.log(`  Health Check : http://localhost:${env.PORT}/api/health`)
  console.log(`  Environment  : ${env.NODE_ENV.toUpperCase()} (Node ${process.version})`)
  console.log(`  CORS Origins : ${env.allowedOrigins.join(', ')}`)

  // 1. Database check (Supabase PostgreSQL)
  if (!env.isSupabaseConfigured) {
    console.log('  Database     : NOT CONFIGURED (set SUPABASE_* in .env)')
  } else {
    const start = Date.now()
    try {
      const supabase = getSupabaseClient()
      const [prodRes, bannerRes, adminRes] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('banners').select('id', { count: 'exact', head: true }),
        supabase.from('admin_users').select('id', { count: 'exact', head: true }),
      ])
      const latency = Date.now() - start
      if (prodRes.error) {
        console.log(`  Database     : ERROR — ${prodRes.error.message}`)
      } else {
        console.log(
          `  Database     : CONNECTED — Supabase PostgreSQL (${maskHost(env.SUPABASE_URL)}, ${latency}ms)`
        )
        console.log(
          `  Records      : ${prodRes.count ?? 0} products | ${bannerRes.count ?? 0} banners | ${adminRes.count ?? 0} admins`
        )
      }
      const adminStatus = await syncSeedAdminFromEnv()
      console.log(`  Super Admin  : ${adminStatus}`)
    } catch (err) {
      console.log(
        `  Database     : UNREACHABLE — ${err instanceof Error ? err.message : 'connection failed'}`
      )
    }
  }

  // 2. Integrations status (never prints secrets)
  console.log(
    `  Cloudinary   : ${
      env.isCloudinaryConfigured
        ? `CONNECTED (cloud: ${env.CLOUDINARY_CLOUD_NAME})`
        : 'NOT CONFIGURED'
    }`
  )
  console.log(`  Paystack     : ${getPaystackMode()}`)

  if (!env.isEmailConfigured) {
    console.log('  Email / SMTP : NOT CONFIGURED')
  } else {
    const smtp = await emailService.verifyConnection()
    console.log(
      `  Email / SMTP : ${
        smtp.ok
          ? `CONNECTED (${env.SMTP_HOST}:${env.SMTP_PORT})`
          : `CONFIGURED (${smtp.error ?? 'verification failed'})`
      }`
    )
  }

  console.log(`${line}\n`)
}

const server = !process.env.VERCEL
  ? app.listen(env.PORT, () => {
      void runStartupDiagnostics()
    })
  : null

function shutdown(signal: string) {
  console.log(`[ShopEase API] Received ${signal}. Closing server...`)
  if (!server) {
    process.exit(0)
    return
  }
  server.close(() => {
    console.log('[ShopEase API] Server closed cleanly.')
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

export default app
