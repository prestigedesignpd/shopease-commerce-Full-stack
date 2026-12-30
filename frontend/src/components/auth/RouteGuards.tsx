import { useEffect, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { env } from '../../config/env'
import { authApi } from '../../services/api/auth.api'
import { useAuthStore, type AdminRole } from '../../stores/auth.store'

function SessionCheckScreen({ label }: { label: string }) {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3 px-4 text-slate-600">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      <p className="text-xs font-medium">{label}</p>
    </div>
  )
}

interface RequireAuthProps {
  children: ReactNode
}

/**
 * Frontend route guard for customer-only routes (/account/*).
 * In API mode, verifies the HTTP-only session cookie via GET /api/auth/me so
 * stale or tampered localStorage cannot unlock protected screens.
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const login = useAuthStore((s) => s.login)
  const logout = useAuthStore((s) => s.logout)
  const location = useLocation()
  const [checking, setChecking] = useState(env.isApiMode)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    authApi
      .me()
      .then((apiUser) => {
        if (!active) return
        login({
          id: apiUser.id,
          email: apiUser.email,
          fullName: apiUser.fullName,
          phone: apiUser.phone ?? undefined,
          avatarUrl: apiUser.avatarUrl,
          emailVerified: apiUser.emailVerified,
          phoneVerified: apiUser.phoneVerified,
        })
      })
      .catch(() => {
        if (!active) return
        logout()
      })
      .finally(() => {
        if (active) setChecking(false)
      })
    return () => {
      active = false
    }
  }, [login, logout])

  if (checking) {
    return <SessionCheckScreen label="Verifying your session..." />
  }

  if (!isAuthenticated) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to="/login" replace state={{ from: next }} />
  }

  return <>{children}</>
}

interface RequireAdminProps {
  children: ReactNode
  allowedRoles?: readonly AdminRole[]
}

/**
 * Frontend route guard for protected operations routes (/admin/*).
 * In API mode, verifies the HTTP-only admin cookie via GET /api/admin/auth/me
 * and syncs the server-authoritative role before rendering any admin route.
 */
export function RequireAdmin({ children, allowedRoles }: RequireAdminProps) {
  const isAdminAuthenticated = useAuthStore((s) => s.isAdminAuthenticated)
  const adminUser = useAuthStore((s) => s.adminUser)
  const adminLogin = useAuthStore((s) => s.adminLogin)
  const adminLogout = useAuthStore((s) => s.adminLogout)
  const location = useLocation()
  const [checking, setChecking] = useState(env.isApiMode)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    authApi
      .adminMe()
      .then((admin) => {
        if (!active) return
        adminLogin({
          id: admin.id,
          fullName: admin.fullName,
          email: admin.email,
          role: admin.role,
        })
      })
      .catch(() => {
        if (!active) return
        adminLogout()
      })
      .finally(() => {
        if (active) setChecking(false)
      })
    return () => {
      active = false
    }
  }, [adminLogin, adminLogout])

  if (checking) {
    return <SessionCheckScreen label="Verifying admin access..." />
  }

  if (!isAdminAuthenticated || !adminUser) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to="/admin/login" replace state={{ from: next }} />
  }

  if (allowedRoles && !allowedRoles.includes(adminUser.role)) {
    return <Navigate to="/admin/forbidden" replace />
  }

  return <>{children}</>
}
