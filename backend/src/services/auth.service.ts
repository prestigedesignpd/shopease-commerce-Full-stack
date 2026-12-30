import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/environment'
import { getSupabaseClient } from '../config/supabase'
import type { AdminRole } from '../middleware/admin.middleware'
import { AppError } from '../middleware/error.middleware'
import { emailService } from './email.service'

const BCRYPT_ROUNDS = 12

interface UserRow {
  id: string
  full_name: string
  email: string
  phone: string | null
  password_hash: string
  avatar_url: string | null
  is_active: boolean
  email_verified_at: string | null
  phone_verified_at: string | null
  email_notifications: boolean
  sms_notifications: boolean
  marketing_emails: boolean
  preferred_currency: string
  preferred_language: string
  created_at: string
}

interface AdminRow {
  id: string
  full_name: string
  email: string
  password_hash: string
  role: AdminRole
  is_active: boolean
  last_login_at: string | null
  created_at: string
}

export function sanitizeCustomer(row: UserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    emailVerified: Boolean(row.email_verified_at),
    phoneVerified: Boolean(row.phone_verified_at),
    preferences: {
      emailNotifications: row.email_notifications,
      smsNotifications: row.sms_notifications,
      marketingEmails: row.marketing_emails,
      preferredCurrency: row.preferred_currency,
      preferredLanguage: row.preferred_language,
    },
    createdAt: row.created_at,
  }
}

export function sanitizeAdmin(row: AdminRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
  }
}

function signCustomerToken(user: { id: string; email: string }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, type: 'customer' },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  )
}

function signAdminToken(admin: { id: string; email: string; role: AdminRole }): string {
  return jwt.sign(
    { sub: admin.id, email: admin.email, role: admin.role, type: 'admin' },
    env.ADMIN_JWT_SECRET,
    { expiresIn: env.ADMIN_JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  )
}

function getResetSecret(passwordHash: string): string {
  // Including a slice of the current password hash makes reset links single-use
  // automatically after the password changes (no extra DB column required).
  return `${env.JWT_SECRET}:reset:${passwordHash.slice(-16)}`
}

function signPasswordResetToken(userId: string, email: string, passwordHash: string): string {
  return jwt.sign(
    { sub: userId, email, purpose: 'password_reset' },
    getResetSecret(passwordHash),
    { expiresIn: '30m' }
  )
}

function signEmailVerificationToken(userId: string, email: string): string {
  return jwt.sign(
    { sub: userId, email, purpose: 'email_verify' },
    `${env.JWT_SECRET}:verify`,
    { expiresIn: '24h' }
  )
}

function getStorefrontBaseUrl(): string {
  return env.allowedOrigins[0] ?? 'http://localhost:5173'
}

export const authService = {
  async registerCustomer(input: {
    fullName: string
    email: string
    password: string
    phone?: string
  }) {
    const supabase = getSupabaseClient()
    const normalizedEmail = input.email.trim().toLowerCase()

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (existing) {
      throw new AppError(409, 'An account with this email already exists.', 'EMAIL_EXISTS')
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)

    const { data, error } = await supabase
      .from('users')
      .insert({
        full_name: input.fullName.trim(),
        email: normalizedEmail,
        phone: input.phone?.trim() || null,
        password_hash: passwordHash,
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(500, 'Failed to create account.', 'CREATE_USER_FAILED')
    }

    const userRow = data as UserRow
    const token = signCustomerToken({ id: userRow.id, email: userRow.email })

    // Fire-and-forget welcome + verification email
    const verifyToken = signEmailVerificationToken(userRow.id, userRow.email)
    const verifyUrl = `${getStorefrontBaseUrl()}/verify-email?token=${encodeURIComponent(verifyToken)}`
    void emailService.sendWelcomeEmail(userRow.email, userRow.full_name, verifyUrl)

    return { user: sanitizeCustomer(userRow), token }
  },

  async requestPasswordReset(email: string) {
    const supabase = getSupabaseClient()
    const normalizedEmail = email.trim().toLowerCase()

    const { data } = await supabase
      .from('users')
      .select('id, full_name, email, password_hash, is_active')
      .eq('email', normalizedEmail)
      .maybeSingle()

    // Non-enumerating: always return the same shape whether or not the account exists
    if (!data || !data.is_active) {
      return { requested: true }
    }

    const resetToken = signPasswordResetToken(
      String(data.id),
      String(data.email),
      String(data.password_hash)
    )
    const resetUrl = `${getStorefrontBaseUrl()}/reset-password?token=${encodeURIComponent(resetToken)}`
    void emailService.sendPasswordResetEmail(String(data.email), String(data.full_name), resetUrl)
    return { requested: true }
  },

  async resetPassword(token: string, newPassword: string) {
    const decoded = jwt.decode(token) as { sub?: string; email?: string; purpose?: string } | null
    if (!decoded?.sub || decoded.purpose !== 'password_reset') {
      throw new AppError(400, 'Invalid or expired password reset link.', 'INVALID_RESET_TOKEN')
    }

    const supabase = getSupabaseClient()
    const { data: user } = await supabase
      .from('users')
      .select('id, email, password_hash, is_active')
      .eq('id', decoded.sub)
      .maybeSingle()

    if (!user || !user.is_active) {
      throw new AppError(400, 'Invalid or expired password reset link.', 'INVALID_RESET_TOKEN')
    }

    try {
      jwt.verify(token, getResetSecret(String(user.password_hash)))
    } catch {
      throw new AppError(400, 'Invalid or expired password reset link.', 'INVALID_RESET_TOKEN')
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)
    const { error } = await supabase
      .from('users')
      .update({ password_hash: passwordHash })
      .eq('id', user.id)

    if (error) {
      throw new AppError(500, 'Failed to update password.', 'PASSWORD_RESET_FAILED')
    }
    return { reset: true }
  },

  async resendVerificationEmail(userId: string) {
    const supabase = getSupabaseClient()
    const { data: user } = await supabase
      .from('users')
      .select('id, full_name, email, email_verified_at')
      .eq('id', userId)
      .maybeSingle()

    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND')
    }
    if (user.email_verified_at) {
      return { alreadyVerified: true }
    }

    const verifyToken = signEmailVerificationToken(String(user.id), String(user.email))
    const verifyUrl = `${getStorefrontBaseUrl()}/verify-email?token=${encodeURIComponent(verifyToken)}`
    await emailService.sendEmailVerification(String(user.email), String(user.full_name), verifyUrl)
    return { sent: true }
  },

  async verifyEmail(token: string) {
    let payload: { sub?: string; email?: string; purpose?: string }
    try {
      payload = jwt.verify(token, `${env.JWT_SECRET}:verify`) as {
        sub?: string
        email?: string
        purpose?: string
      }
    } catch {
      throw new AppError(400, 'Invalid or expired verification link.', 'INVALID_VERIFY_TOKEN')
    }

    if (!payload.sub || payload.purpose !== 'email_verify') {
      throw new AppError(400, 'Invalid verification link.', 'INVALID_VERIFY_TOKEN')
    }

    const supabase = getSupabaseClient()
    const { error } = await supabase
      .from('users')
      .update({ email_verified_at: new Date().toISOString() })
      .eq('id', payload.sub)

    if (error) {
      throw new AppError(500, 'Failed to verify email.', 'VERIFY_EMAIL_FAILED')
    }
    return { verified: true }
  },

  async loginCustomer(input: { email: string; password: string }) {
    const supabase = getSupabaseClient()
    const normalizedEmail = input.email.trim().toLowerCase()

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (error || !data) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS')
    }

    const userRow = data as UserRow
    if (!userRow.is_active) {
      throw new AppError(403, 'This account has been suspended.', 'ACCOUNT_SUSPENDED')
    }

    const matches = await bcrypt.compare(input.password, userRow.password_hash)
    if (!matches) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS')
    }

    const token = signCustomerToken({ id: userRow.id, email: userRow.email })
    return { user: sanitizeCustomer(userRow), token }
  },

  async getCustomerById(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND')
    }

    return sanitizeCustomer(data as UserRow)
  },

  async loginAdmin(input: { email: string; password: string }) {
    const supabase = getSupabaseClient()
    const normalizedEmail = input.email.trim().toLowerCase()

    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (error || !data) {
      throw new AppError(401, 'Invalid admin credentials.', 'INVALID_CREDENTIALS')
    }

    const adminRow = data as AdminRow
    if (!adminRow.is_active) {
      throw new AppError(403, 'This admin account is inactive.', 'ADMIN_INACTIVE')
    }

    const matches = await bcrypt.compare(input.password, adminRow.password_hash)
    if (!matches) {
      throw new AppError(401, 'Invalid admin credentials.', 'INVALID_CREDENTIALS')
    }

    await supabase
      .from('admin_users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', adminRow.id)

    const token = signAdminToken({
      id: adminRow.id,
      email: adminRow.email,
      role: adminRow.role,
    })

    return { admin: sanitizeAdmin(adminRow), token }
  },

  async getAdminById(adminId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', adminId)
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Admin account not found.', 'ADMIN_NOT_FOUND')
    }

    return sanitizeAdmin(data as AdminRow)
  },
}
