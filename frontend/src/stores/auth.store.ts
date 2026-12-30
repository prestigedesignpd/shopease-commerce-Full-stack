import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { env } from '../config/env'

export type AdminRole =
  | 'super_admin'
  | 'manager'
  | 'operations'
  | 'support'
  | 'sales'
  | 'content'
  | 'marketing'
  | 'auditor'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  phone: string
  avatarUrl: string | null
  memberSince: string
  emailVerified: boolean
  phoneVerified: boolean
}

export interface AdminSessionUser {
  id: string
  fullName: string
  email: string
  role: AdminRole
  signedInAt: string
}

interface AuthStoreState {
  // Customer session (preview state — backend JWT/cookie session required in production)
  user: AuthUser | null
  isAuthenticated: boolean
  login: (payload: {
    id?: string
    email: string
    fullName?: string
    phone?: string
    avatarUrl?: string | null
    emailVerified?: boolean
    phoneVerified?: boolean
  }) => AuthUser
  register: (payload: { id?: string; fullName: string; email: string; phone?: string }) => AuthUser
  updateProfile: (patch: Partial<Pick<AuthUser, 'fullName' | 'phone' | 'avatarUrl'>>) => void
  logout: () => void

  // Admin session (separate from customer session)
  adminUser: AdminSessionUser | null
  isAdminAuthenticated: boolean
  adminLogin: (payload: {
    id?: string
    fullName?: string
    email: string
    role?: AdminRole
  }) => AdminSessionUser
  adminLogout: () => void
}

const DEFAULT_DEMO_USER: AuthUser = {
  id: 'CUS-001',
  fullName: 'Bright Okafor',
  email: 'bright@example.com',
  phone: '+234 700 123 4567',
  avatarUrl: null,
  memberSince: 'Nov 9, 2025',
  emailVerified: true,
  phoneVerified: true,
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set, get) => ({
      // In live API mode start signed out until verified by server cookie /api/auth/me
      user: env.isApiMode ? null : DEFAULT_DEMO_USER,
      isAuthenticated: !env.isApiMode,

      login: ({ id, email, fullName, phone, avatarUrl, emailVerified, phoneVerified }) => {
        const cleanedEmail = email.trim().toLowerCase()
        const derivedName =
          fullName?.trim() ||
          cleanedEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (ch) => ch.toUpperCase())
        const nextUser: AuthUser = {
          id: id || 'CUS-001',
          fullName: derivedName || DEFAULT_DEMO_USER.fullName,
          email: cleanedEmail || DEFAULT_DEMO_USER.email,
          phone: phone?.trim() || (env.isApiMode ? '' : DEFAULT_DEMO_USER.phone),
          avatarUrl: avatarUrl !== undefined ? avatarUrl : get().user?.avatarUrl ?? null,
          memberSince: get().user?.memberSince ?? new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          emailVerified: emailVerified ?? !env.isApiMode,
          phoneVerified: phoneVerified ?? !env.isApiMode,
        }
        set({ user: nextUser, isAuthenticated: true })
        return nextUser
      },

      register: ({ id, fullName, email, phone }) => {
        const nextUser: AuthUser = {
          id: id || `CUS-${Date.now().toString().slice(-4)}`,
          fullName: fullName.trim() || 'ShopEase Customer',
          email: email.trim().toLowerCase(),
          phone: phone?.trim() || '',
          avatarUrl: null,
          memberSince: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          emailVerified: false,
          phoneVerified: false,
        }
        set({ user: nextUser, isAuthenticated: true })
        return nextUser
      },

      updateProfile: (patch) => {
        const current = get().user
        if (!current) return
        set({ user: { ...current, ...patch } })
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      adminUser: null,
      isAdminAuthenticated: false,

      adminLogin: ({ id, fullName, email, role = 'super_admin' }) => {
        const cleanedEmail = email.trim().toLowerCase()
        const displayName =
          fullName?.trim() ||
          cleanedEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (ch) => ch.toUpperCase())
        const session: AdminSessionUser = {
          id: id || 'ADM-001',
          fullName: displayName || 'Super Admin',
          email: cleanedEmail,
          role,
          signedInAt: new Date().toISOString(),
        }
        set({ adminUser: session, isAdminAuthenticated: true })
        return session
      },

      adminLogout: () => set({ adminUser: null, isAdminAuthenticated: false }),
    }),
    {
      name: 'shopease-auth-preview',
    }
  )
)
