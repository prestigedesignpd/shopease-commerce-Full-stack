import { useEffect, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  FileQuestion,
  Home,
  Inbox,
  Lock,
  RefreshCw,
  WifiOff,
} from 'lucide-react'
import { isRouteErrorResponse, Link, useNavigate, useRouteError } from 'react-router-dom'

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  secondaryAction,
}: {
  title: string
  description: string
  icon?: ReactNode
  actionLabel?: string
  onAction?: () => void
  secondaryAction?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-3 text-slate-400">
        {icon ?? <Inbox className="h-9 w-9 stroke-[1.5]" />}
      </div>
      <h3 className="text-sm font-extrabold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
      {(actionLabel && onAction) || secondaryAction ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex h-8 items-center rounded-none border border-indigo-600 bg-indigo-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-indigo-700"
            >
              {actionLabel}
            </button>
          )}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  )
}

export function ChartEmptyState({
  title = 'No chart data for this period',
  description = 'Try selecting a wider date range or clearing active filters.',
  heightClass = 'h-56',
}: {
  title?: string
  description?: string
  heightClass?: string
}) {
  return (
    <div
      className={`flex ${heightClass} w-full flex-col items-center justify-center border border-dashed border-slate-300 bg-slate-50 px-4 text-center`}
    >
      <BarChart3 className="mb-2 h-7 w-7 text-slate-400" />
      <p className="text-xs font-bold text-slate-800">{title}</p>
      <p className="mt-0.5 max-w-xs text-[11px] text-slate-500">{description}</p>
    </div>
  )
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this data right now. Please try again.',
  onRetry,
}: {
  title?: string
  description?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-rose-200 bg-rose-50/60 px-4 py-10 text-center">
      <AlertTriangle className="mb-2.5 h-8 w-8 text-rose-600" />
      <h3 className="text-sm font-extrabold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-slate-600">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex h-8 items-center gap-1.5 border border-rose-600 bg-white px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  )
}

export function KpiSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 animate-pulse border border-slate-200 bg-white p-4"
        >
          <div className="h-3 w-24 bg-slate-200" />
          <div className="mt-3 h-6 w-32 bg-slate-200" />
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({
  rows = 6,
  cols = 6,
}: {
  rows?: number
  cols?: number
}) {
  return (
    <div className="overflow-hidden border border-slate-200 bg-white">
      <div className="h-10 bg-slate-800/90" />
      <div className="divide-y divide-slate-200">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="grid gap-4 px-4 py-3"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div key={cIdx} className="h-4 animate-pulse bg-slate-200" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ChartSkeleton({ heightClass = 'h-72' }: { heightClass?: string }) {
  return (
    <div className={`${heightClass} w-full animate-pulse border border-slate-200 bg-white p-5`}>
      <div className="h-4 w-40 bg-slate-200" />
      <div className="mt-2 h-3 w-64 bg-slate-100" />
      <div className="mt-6 h-[calc(100%-56px)] bg-slate-100" />
    </div>
  )
}

export function AdminNotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center border border-slate-300 bg-white px-6 py-16 text-center">
      <FileQuestion className="mb-3 h-12 w-12 text-indigo-600 stroke-[1.5]" />
      <p className="font-mono text-xs font-extrabold tracking-widest text-indigo-600 uppercase">
        Error 404
      </p>
      <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
        Admin Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-xs text-slate-500">
        The admin page you requested does not exist or may have been moved.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-9 items-center gap-1.5 border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Go Back</span>
        </button>
        <Link
          to="/admin"
          className="inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </div>
  )
}

export function StoreNotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
      <FileQuestion className="mb-3 h-14 w-14 text-[#FF6B1A] stroke-[1.5]" />
      <p className="font-mono text-xs font-extrabold tracking-widest text-[#FF6B1A] uppercase">
        404 Not Found
      </p>
      <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        The link may be outdated or the product/page may have moved.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-10 items-center gap-1.5 border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Go Back</span>
        </button>
        <Link
          to="/"
          className="inline-flex h-10 items-center gap-1.5 bg-[#FF6B1A] px-5 text-xs font-bold text-white hover:bg-[#E85A0D]"
        >
          <Home className="h-4 w-4" />
          <span>Back to Store</span>
        </Link>
      </div>
    </div>
  )
}

export function AdminForbiddenPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center border border-amber-200 bg-white px-6 py-16 text-center">
      <Lock className="mb-3 h-12 w-12 text-amber-600 stroke-[1.5]" />
      <p className="font-mono text-xs font-extrabold tracking-widest text-amber-700 uppercase">
        Error 403
      </p>
      <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
        Access Restricted
      </h1>
      <p className="mt-2 max-w-md text-xs text-slate-500">
        Your admin role does not have permission to view this section. Contact a Super Admin if you need access.
      </p>
      <Link
        to="/admin"
        className="mt-6 inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  )
}

export function RouteErrorElement() {
  const error = useRouteError()
  let heading = 'Unexpected Application Error'
  let message = 'Something went wrong while loading this page. Try reloading.'

  if (isRouteErrorResponse(error)) {
    heading = `${error.status} ${error.statusText || 'Error'}`
    message = typeof error.data === 'string' ? error.data : message
  } else if (error instanceof Error && import.meta.env.DEV) {
    message = error.message
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-16 text-center">
      <div className="w-full max-w-md border border-slate-300 bg-white p-8">
        <AlertTriangle className="mx-auto mb-3 h-11 w-11 text-rose-600" />
        <h1 className="text-xl font-extrabold text-slate-900">{heading}</h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">{message}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload Page</span>
          </button>
          <a
            href="/"
            className="inline-flex h-9 items-center gap-1.5 border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-slate-900"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Go Home</span>
          </a>
        </div>
      </div>
    </div>
  )
}

export function OfflineBanner() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  if (online) return null

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-center text-xs font-bold text-slate-950"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>You are currently offline. Changes cannot be synced until your connection returns.</span>
    </div>
  )
}
