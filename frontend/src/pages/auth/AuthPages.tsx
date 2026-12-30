import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { authApi } from '../../services/api/auth.api'
import type { NormalizedApiError } from '../../types/api'
import { useAuthStore } from '../../stores/auth.store'
import { sanitizeRedirectPath } from '../../utils/security'

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.5 7.4l3.2 2.3C7.6 7.5 9.6 6 12 6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4c-3.7 0-6.9 2.1-8.5 5z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.6c2.6 0 4.8-.9 6.4-2.3l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.5-4.1l-3.2 2.5c1.6 3.2 4.9 5.4 8.7 5.4z"
      />
      <path
        fill="#4285F4"
        d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.8l3 2.5c1.8-1.6 2.8-4.1 2.8-7.6z"
      />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 fill-[#111827]" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16.365 12.567c-.026-2.536 2.07-3.758 2.164-3.816-1.18-1.724-3.014-1.96-3.666-1.987-1.56-.158-3.046.92-3.838.92-.791 0-2.012-.897-3.307-.873-1.701.025-3.27.99-4.146 2.515-1.768 3.068-.452 7.612 1.27 10.1.842 1.218 1.845 2.586 3.162 2.537 1.27-.05 1.75-.82 3.283-.82 1.533 0 1.965.82 3.306.795 1.365-.025 2.23-1.24 3.065-2.46.968-1.412 1.366-2.779 1.39-2.85-.03-.013-2.658-1.02-2.683-4.061zM13.84 5.1c.7-.848 1.172-2.028 1.043-3.2-1.01.04-2.23.672-2.953 1.52-.648.75-1.216 1.95-1.064 3.104 1.125.087 2.273-.573 2.974-1.424z" />
    </svg>
  )
}

interface InputFieldProps {
  id: string
  label: string
  type: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  icon: 'mail' | 'lock' | 'user'
  showToggle?: boolean
  isPasswordVisible?: boolean
  onTogglePassword?: () => void
  autoComplete?: string
}

function AuthInputField({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  icon,
  showToggle = false,
  isPasswordVisible = false,
  onTogglePassword,
  autoComplete,
}: InputFieldProps) {
  const Icon = icon === 'mail' ? Mail : icon === 'lock' ? Lock : User

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-[11px] font-semibold text-[#1F242D]"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]"
          aria-hidden="true"
        />
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="h-9.5 w-full rounded-lg border border-[#D1D5DB] bg-white pr-9 pl-9 text-[13px] text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/15 sm:h-10"
        />
        {showToggle && onTogglePassword && (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#1F242D]"
          >
            {isPasswordVisible ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setError('')
    try {
      if (env.isApiMode) {
        const apiUser = await authApi.login({ email, password })
        login({
          id: apiUser.id,
          email: apiUser.email,
          fullName: apiUser.fullName,
          phone: apiUser.phone ?? undefined,
          avatarUrl: apiUser.avatarUrl,
          emailVerified: apiUser.emailVerified,
          phoneVerified: apiUser.phoneVerified,
        })
        toast.success(`Signed in as ${apiUser.fullName}`)
      } else {
        const user = login({ email })
        toast.success(`Signed in as ${user.fullName}`)
      }
      const rawFrom = (location.state as { from?: string } | null)?.from
      const target = sanitizeRedirectPath(rawFrom, '/account')
      navigate(target, { replace: true })
    } catch (err) {
      const apiErr = err as NormalizedApiError
      setError(apiErr.message || 'Sign in failed. Please check your credentials.')
    }
  }

  return (
    <div>
      <h1 className="text-center text-xl font-bold tracking-tight text-[#151B26] sm:text-[22px]">
        Welcome Back
      </h1>
      <p className="mt-1 text-center text-[11.5px] text-[#6B7280]">
        Sign in to continue shopping on ShopEase
      </p>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <AuthInputField
          id="login-email"
          label="Email Address"
          type="email"
          icon="mail"
          value={email}
          onChange={setEmail}
          placeholder="Enter your email address"
          autoComplete="email"
        />

        <AuthInputField
          id="login-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          icon="lock"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          showToggle
          isPasswordVisible={showPassword}
          onTogglePassword={() => setShowPassword((p) => !p)}
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between text-[11.5px]">
          <label className="flex cursor-pointer items-center gap-1.5 text-[#374151]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#D1D5DB] accent-[#FF6B1A]"
            />
            <span>Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="font-semibold text-[#1E3A8A] hover:text-[#FF6B1A]"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="inline-flex h-9.5 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF6B1A] text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#E85A0D] sm:h-10"
        >
          <span>Sign In</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <div className="my-3.5 flex items-center gap-3 text-[10px] font-semibold text-[#9CA3AF]">
        <span className="h-px flex-1 bg-[#E5E7EB]" />
        <span>OR</span>
        <span className="h-px flex-1 bg-[#E5E7EB]" />
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => toast.info('Google sign-in is coming soon.')}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white text-xs font-semibold text-[#1F242D] transition-colors hover:bg-[#F9FAFB] sm:h-9.5"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>
        <button
          type="button"
          onClick={() => toast.info('Apple sign-in is coming soon.')}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white text-xs font-semibold text-[#1F242D] transition-colors hover:bg-[#F9FAFB] sm:h-9.5"
        >
          <AppleIcon />
          <span>Continue with Apple</span>
        </button>
      </div>

      <p className="mt-4 text-center text-[11.5px] text-[#4B5563]">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-[#FF6B1A] underline hover:text-[#E85A0D]">
          Register
        </Link>
      </p>
    </div>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const register = useAuthStore((s) => s.register)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!agreeTerms) {
      setError('Please agree to the Terms & Conditions and Privacy Policy.')
      return
    }
    setError('')
    try {
      if (env.isApiMode) {
        const apiUser = await authApi.register({ fullName, email, password })
        register({
          id: apiUser.id,
          fullName: apiUser.fullName,
          email: apiUser.email,
          phone: apiUser.phone ?? undefined,
        })
        toast.success(`Welcome to ShopEase, ${apiUser.fullName}! Check your email to verify your account.`)
        navigate('/verify-email', { state: { email: apiUser.email }, replace: true })
      } else {
        register({ fullName, email })
        toast.success('Account created! Check your email to verify your account.')
        navigate('/verify-email', { state: { email } })
      }
    } catch (err) {
      const apiErr = err as NormalizedApiError
      setError(apiErr.message || 'Unable to create account.')
    }
  }

  return (
    <div>
      <h1 className="text-center text-xl font-bold tracking-tight text-[#151B26] sm:text-[22px]">
        Create Account
      </h1>
      <p className="mt-1 text-center text-[11.5px] text-[#6B7280]">
        Join ShopEase for fast, seamless shopping
      </p>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5 sm:space-y-3">
        <AuthInputField
          id="register-name"
          label="Full Name"
          type="text"
          icon="user"
          value={fullName}
          onChange={setFullName}
          placeholder="Enter your full name"
          autoComplete="name"
        />

        <AuthInputField
          id="register-email"
          label="Email Address"
          type="email"
          icon="mail"
          value={email}
          onChange={setEmail}
          placeholder="Enter your email address"
          autoComplete="email"
        />

        <AuthInputField
          id="register-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          icon="lock"
          value={password}
          onChange={setPassword}
          placeholder="Create a password"
          showToggle
          isPasswordVisible={showPassword}
          onTogglePassword={() => setShowPassword((p) => !p)}
          autoComplete="new-password"
        />

        <AuthInputField
          id="register-confirm-password"
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          icon="lock"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Confirm your password"
          showToggle
          isPasswordVisible={showConfirmPassword}
          onTogglePassword={() => setShowConfirmPassword((p) => !p)}
          autoComplete="new-password"
        />

        <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[11px] text-[#374151]">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-[#D1D5DB] accent-[#FF6B1A]"
          />
          <span>
            I agree to the{' '}
            <Link to="/terms" className="font-semibold text-[#FF6B1A] underline">
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="font-semibold text-[#FF6B1A] underline">
              Privacy Policy
            </Link>
          </span>
        </label>

        <button
          type="submit"
          className="inline-flex h-9.5 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF6B1A] text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#E85A0D] sm:h-10"
        >
          <span>Create Account</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <p className="mt-4 text-center text-[11.5px] text-[#4B5563]">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#FF6B1A] underline hover:text-[#E85A0D]">
          Login
        </Link>
      </p>
    </div>
  )
}

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setIsSubmitting(true)
    try {
      if (env.isApiMode) {
        await authApi.forgotPassword(email.trim())
        setSent(true)
        toast.success('If an account exists for that email, a reset link has been sent.')
      } else {
        toast.success('Reset link sent! Check your email.')
        navigate('/reset-password')
      }
    } catch (err) {
      const apiErr = err as NormalizedApiError
      setError(apiErr.message || 'Unable to send reset link. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-center text-xl font-bold tracking-tight text-[#151B26] sm:text-[22px]">
        Forgot Password?
      </h1>
      <p className="mt-1 text-center text-[11.5px] leading-relaxed text-[#6B7280]">
        Enter your email and we&apos;ll send you a password reset link.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {sent ? (
        <div className="mt-6 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-center text-xs text-[#166534]">
          <p className="font-bold">Check your inbox</p>
          <p className="mt-1">
            If an account is registered with <strong>{email}</strong>, we&apos;ve sent a
            password reset link that expires in 30 minutes.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <AuthInputField
            id="forgot-email"
            label="Email Address"
            type="email"
            icon="mail"
            value={email}
            onChange={setEmail}
            placeholder="Enter your email address"
            autoComplete="email"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D] disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isSubmitting ? 'Sending...' : 'Send Reset Link'}</span>
            {!isSubmitting ? <ArrowRight className="h-4 w-4" /> : null}
          </button>
        </form>
      )}

      <div className="my-5 flex items-center gap-3 text-[11px] font-semibold text-[#9CA3AF]">
        <span className="h-px flex-1 bg-[#E5E7EB]" />
        <span>OR</span>
        <span className="h-px flex-1 bg-[#E5E7EB]" />
      </div>

      <Link
        to="/login"
        className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#1F242D] hover:text-[#FF6B1A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Login</span>
      </Link>
    </div>
  )
}

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (env.isApiMode && !token) {
      setError('Missing or invalid reset token. Please request a new password reset link.')
      return
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    setIsSubmitting(true)
    try {
      if (env.isApiMode) {
        await authApi.resetPassword({ token, newPassword })
        toast.success('Password reset successfully. Please sign in.')
      }
      navigate('/login', { replace: true })
    } catch (err) {
      const apiErr = err as NormalizedApiError
      setError(apiErr.message || 'Unable to reset password. The link may have expired.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-center text-xl font-bold tracking-tight text-[#151B26] sm:text-[22px]">
        Reset Your Password
      </h1>
      <p className="mt-1 text-center text-[11.5px] text-[#6B7280]">
        Enter your new password below
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {env.isApiMode && !token && (
        <div className="mt-4 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]">
          No reset token detected in the URL.{' '}
          <Link to="/forgot-password" className="font-bold underline">
            Request a new link
          </Link>
          .
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <AuthInputField
          id="reset-new-password"
          label="New Password"
          type={showNew ? 'text' : 'password'}
          icon="lock"
          value={newPassword}
          onChange={setNewPassword}
          placeholder="Minimum 8 characters"
          showToggle
          isPasswordVisible={showNew}
          onTogglePassword={() => setShowNew((p) => !p)}
          autoComplete="new-password"
        />

        <AuthInputField
          id="reset-confirm-password"
          label="Confirm New Password"
          type={showConfirm ? 'text' : 'password'}
          icon="lock"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Confirm new password"
          showToggle
          isPasswordVisible={showConfirm}
          onTogglePassword={() => setShowConfirm((p) => !p)}
          autoComplete="new-password"
        />

        <button
          type="submit"
          disabled={isSubmitting || (env.isApiMode && !token)}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D] disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>{isSubmitting ? 'Updating...' : 'Reset Password'}</span>
          {!isSubmitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>
    </div>
  )
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified' | 'error'>(
    env.isApiMode && token ? 'verifying' : 'idle'
  )
  const [errorMessage, setErrorMessage] = useState('')
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    if (!env.isApiMode || !token) return
    let active = true
    authApi
      .verifyEmail(token)
      .then(() => {
        if (!active) return
        setStatus('verified')
        toast.success('Email verified successfully!')
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        setStatus('error')
        setErrorMessage(apiErr.message || 'Verification link is invalid or has expired.')
      })
    return () => {
      active = false
    }
  }, [token])

  const handleResend = async () => {
    if (!env.isApiMode) {
      toast.success('Verification link resent to your email address.')
      return
    }
    setIsResending(true)
    try {
      const res = await authApi.resendVerification()
      if (res.alreadyVerified) {
        setStatus('verified')
        toast.info('Your email is already verified.')
      } else {
        toast.success('Verification link sent to your email address.')
      }
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Please sign in first to resend a verification email.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="text-center">
      {/* Mail Icon with Status Badge */}
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EFF4FF]">
        {status === 'verifying' ? (
          <Loader2 className="h-7 w-7 animate-spin text-[#1D4ED8]" />
        ) : (
          <Mail className="h-7 w-7 text-[#1D4ED8]" strokeWidth={1.8} />
        )}
        <span
          className={`absolute right-0 bottom-0 inline-flex h-6 w-6 items-center justify-center rounded-full text-white ring-2 ring-white ${
            status === 'error' ? 'bg-[#EF4444]' : 'bg-[#22C55E]'
          }`}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      </div>

      <h1 className="mt-3.5 text-xl font-bold tracking-tight text-[#151B26] sm:text-[22px]">
        {status === 'verified'
          ? 'Email Verified!'
          : status === 'verifying'
            ? 'Verifying Your Email...'
            : status === 'error'
              ? 'Verification Failed'
              : 'Verify Your Email'}
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
        {status === 'verified' ? (
          'Your email address has been confirmed. You can now enjoy full access to your ShopEase account.'
        ) : status === 'error' ? (
          errorMessage
        ) : status === 'verifying' ? (
          'Please wait a moment while we confirm your email address.'
        ) : (
          <>
            We&apos;ve sent a verification link to your email address.
            <span className="block">
              Please check your inbox and click the link to verify your account.
            </span>
          </>
        )}
      </p>

      {status === 'verified' ? (
        <Link
          to="/login"
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] px-6 text-xs font-bold text-white hover:bg-[#E85A0D]"
        >
          <span>Continue to Login</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#DBEAFE] bg-[#F0F5FF] px-4 py-3 text-xs text-[#1F242D]">
          <Info className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
          <span>
            Didn&apos;t receive the email?{' '}
            <button
              type="button"
              disabled={isResending}
              onClick={handleResend}
              className="font-bold text-[#FF6B1A] underline hover:text-[#E85A0D] disabled:opacity-60"
            >
              {isResending ? 'Sending...' : 'Resend Link'}
            </button>
          </span>
        </div>
      )}

      <Link
        to="/"
        className="mt-5 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#1F242D] hover:text-[#FF6B1A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </Link>
    </div>
  )
}
