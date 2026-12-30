import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { authApi } from '../../services/api/auth.api'
import type { NormalizedApiError } from '../../types/api'
import { useAuthStore } from '../../stores/auth.store'
import { sanitizeRedirectPath } from '../../utils/security'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const adminLogin = useAuthStore((s) => s.adminLogin)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid admin email address.')
      return
    }
    if (password.trim().length < 8) {
      toast.error('Admin password must be at least 8 characters.')
      return
    }

    setIsSubmitting(true)
    try {
      if (env.isApiMode) {
        const admin = await authApi.adminLogin({ email, password })
        adminLogin({
          id: admin.id,
          fullName: admin.fullName,
          email: admin.email,
          role: admin.role,
        })
        toast.success(`Signed in as ${admin.fullName}`)
      } else {
        adminLogin({ email })
        toast.success('Signed in to Admin Portal')
      }
      const rawFrom = (location.state as { from?: string } | null)?.from
      const target = sanitizeRedirectPath(rawFrom, '/admin', '/admin')
      navigate(target, { replace: true })
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to sign in. Please check your credentials.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white px-4 py-6 sm:bg-[#F4F6FA] sm:px-6 sm:py-8">
      <div className="w-full max-w-[385px] bg-white p-1 sm:rounded-lg sm:border sm:border-[#D1D5DB] sm:p-7 sm:shadow-xs">
        <div className="mb-5 text-center">
          <p className="text-[11px] font-bold tracking-widest text-indigo-600 uppercase">
            ShopEase
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight text-slate-900 sm:text-[22px]">
            Admin Login
          </h1>
          <p className="mt-1 text-[11.5px] text-[#64748B]">
            Sign in to access the operations dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-[11px] font-semibold text-[#334155]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shopease.ng"
                className="h-9.5 w-full rounded-lg border border-[#CBD5E1] bg-white pr-3 pl-9 text-[13px] text-slate-900 placeholder:text-[#94A3B8] focus:border-indigo-600 focus:outline-none sm:h-10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-[11px] font-semibold text-[#334155]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-9.5 w-full rounded-lg border border-[#CBD5E1] bg-white pr-9 pl-9 text-[13px] text-slate-900 placeholder:text-[#94A3B8] focus:border-indigo-600 focus:outline-none sm:h-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#64748B] hover:text-slate-900"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-9.5 w-full items-center justify-center rounded-lg bg-indigo-600 text-[13px] font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 sm:h-10"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-4 border-t border-slate-100 pt-3.5 text-center text-[10.5px] leading-relaxed text-slate-500">
          Authorized personnel only. Admin accounts are provisioned exclusively by a
          Super Admin.
        </p>
      </div>
    </div>
  )
}
