import { useEffect, useState } from 'react'
import {
  Bell,
  Coins,
  Globe,
  Save,
  Settings,
  Shield,
  Store,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminToggle } from '../../components/admin/AdminToggle'
import { CurrencyFlag } from '../../components/common/CurrencyFlag'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import { SUPPORTED_CURRENCIES, useCurrencyStore } from '../../stores/currency.store'
import type { NormalizedApiError } from '../../types/api'
import { formatCurrency } from '../../utils/currency'

type SettingsTab =
  | 'general'
  | 'currency'
  | 'shipping'
  | 'notifications'
  | 'security'

const TABS: Array<{ id: SettingsTab; label: string; icon: typeof Store }> = [
  { id: 'general', label: 'Store Profile', icon: Store },
  { id: 'currency', label: 'Currency Switcher', icon: Coins },
  { id: 'shipping', label: 'Shipping & Fulfilment', icon: Truck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
]

export function AdminSettingsPage() {
  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const setCurrencyCode = useCurrencyStore((s) => s.setCurrencyCode)
  const activeCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ?? SUPPORTED_CURRENCIES[0]

  const [activeTab, setActiveTab] = useState<SettingsTab>('currency')
  const [storeName, setStoreName] = useState('ShopEase Nigeria')
  const [supportEmail, setSupportEmail] = useState('support@shopease.ng')
  const [supportPhone, setSupportPhone] = useState('+234 800 000 0000')
  const [timezone, setTimezone] = useState('Africa/Lagos')

  // Shipping & Fulfilment
  const [ngDispatchDays, setNgDispatchDays] = useState('1–3 business days')
  const [cnAirDays, setCnAirDays] = useState('7–14 days')
  const [cnSeaDays, setCnSeaDays] = useState('21–35 days')
  const [freeShippingMin, setFreeShippingMin] = useState('50000')

  // Notifications
  const [notifyNewOrder, setNotifyNewOrder] = useState(true)
  const [notifyLowStock, setNotifyLowStock] = useState(true)
  const [notifyPaymentFailed, setNotifyPaymentFailed] = useState(true)
  const [notifyShipmentDelay, setNotifyShipmentDelay] = useState(true)

  // Security
  const [require2FA, setRequire2FA] = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState('60')
  const [auditRetention, setAuditRetention] = useState('365')

  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listSettings()
      .then((rows) => {
        if (!active) return
        const list = rows as Array<{ key: string; value: Record<string, unknown> }>
        const profile = list.find((s) => s.key === 'store_profile')?.value
        if (profile) {
          if (typeof profile.name === 'string') setStoreName(profile.name)
          if (typeof profile.supportEmail === 'string') setSupportEmail(profile.supportEmail)
          if (typeof profile.supportPhone === 'string') setSupportPhone(profile.supportPhone)
          if (typeof profile.timezone === 'string') setTimezone(profile.timezone)
        }
        const shipping = list.find((s) => s.key === 'shipping_config')?.value
        if (shipping) {
          if (typeof shipping.ngDispatchDays === 'string') setNgDispatchDays(shipping.ngDispatchDays)
          if (typeof shipping.cnAirDays === 'string') setCnAirDays(shipping.cnAirDays)
          if (typeof shipping.cnSeaDays === 'string') setCnSeaDays(shipping.cnSeaDays)
          if (shipping.freeShippingMin !== undefined) setFreeShippingMin(String(shipping.freeShippingMin))
        }
        const curr = list.find((s) => s.key === 'currency_config')?.value
        if (curr && typeof curr.defaultCurrency === 'string') {
          setCurrencyCode(curr.defaultCurrency)
        }
      })
      .catch(() => {
        // Leave defaults if unavailable
      })
    return () => {
      active = false
    }
  }, [setCurrencyCode])

  const handleCurrencySelect = (code: string) => {
    const next = SUPPORTED_CURRENCIES.find((c) => c.code === code)
    if (!next) return
    setCurrencyCode(code)
    if (env.isApiMode) {
      void adminApi.upsertSetting('currency_config', { defaultCurrency: code, baseCurrency: 'NGN' })
    }
    toast.success(`Switched store currency to ${next.name} (${next.code} ${next.symbol}) — prices updated everywhere.`)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!env.isApiMode) {
      toast.success(`Settings saved locally (Active currency: ${currencyCode}).`)
      return
    }
    setIsSaving(true)
    try {
      await Promise.all([
        adminApi.upsertSetting('store_profile', {
          name: storeName,
          supportEmail,
          supportPhone,
          timezone,
        }),
        adminApi.upsertSetting('currency_config', {
          baseCurrency: 'NGN',
          defaultCurrency: currencyCode,
          freeShippingThresholdKobo: Math.round((Number(freeShippingMin) || 0) * 100),
        }),
        adminApi.upsertSetting('shipping_config', {
          ngDispatchDays,
          cnAirDays,
          cnSeaDays,
          freeShippingMin: Number(freeShippingMin) || 0,
        }),
        adminApi.upsertSetting('notifications_config', {
          notifyNewOrder,
          notifyLowStock,
          notifyPaymentFailed,
          notifyShipmentDelay,
        }),
        adminApi.upsertSetting('security_config', {
          require2FA,
          sessionTimeout: Number(sessionTimeout) || 60,
          auditRetention: Number(auditRetention) || 365,
        }),
      ])
      toast.success(`Settings saved to Supabase (Active currency: ${currencyCode}).`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to save settings (Super Admin required).')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Settings className="mt-0.5 h-7 w-7 shrink-0 text-indigo-600" />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Admin Settings
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Configure store profile, display currency (20 currencies), shipping estimates, and security.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
          <CurrencyFlag
            countryCode={activeCurrency.countryCode}
            label={`${activeCurrency.name} flag`}
          />
          <span>
            Active: {activeCurrency.code} ({activeCurrency.symbol})
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Tabs Sidebar */}
        <aside className="rounded-none border border-slate-200 bg-white p-3 lg:col-span-3 lg:self-start">
          <nav aria-label="Settings sections" className="space-y-1">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-full items-center gap-2.5 rounded-none px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Settings Form Card */}
        <form
          onSubmit={handleSave}
          className="rounded-none border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-9"
        >
          {activeTab === 'general' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Store Profile</h2>
                <p className="text-xs text-slate-500">
                  Basic storefront identity and contact information shown to customers.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="store-name" className="mb-1 block text-xs font-bold text-slate-700">
                    Store Name
                  </label>
                  <input
                    id="store-name"
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="support-email" className="mb-1 block text-xs font-bold text-slate-700">
                    Support Email
                  </label>
                  <input
                    id="support-email"
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="support-phone" className="mb-1 block text-xs font-bold text-slate-700">
                    Support Phone
                  </label>
                  <input
                    id="support-phone"
                    type="tel"
                    value={supportPhone}
                    onChange={(e) => setSupportPhone(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="default-currency-select" className="mb-1 block text-xs font-bold text-slate-700">
                    Active Display Currency
                  </label>
                  <select
                    id="default-currency-select"
                    value={currencyCode}
                    onChange={(e) => handleCurrencySelect(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="store-timezone"
                    className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700"
                  >
                    <Globe className="h-3.5 w-3.5 text-slate-500" />
                    Display Timezone
                  </label>
                  <select
                    id="store-timezone"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    <option value="Africa/Lagos">Africa/Lagos (WAT, UTC+1)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'currency' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Store Currency Switcher ({SUPPORTED_CURRENCIES.length} Currencies)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select a currency below to convert and display prices everywhere across the storefront and admin dashboard.
                  </p>
                </div>
                <div className="border border-slate-200 bg-slate-50 px-3 py-2 text-right text-xs">
                  <p className="text-[10.5px] text-slate-500">Preview: ₦50,000 item</p>
                  <p className="text-base font-extrabold text-indigo-700">
                    {formatCurrency(50000)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {SUPPORTED_CURRENCIES.map((curr) => {
                  const isActive = curr.code === currencyCode
                  return (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => handleCurrencySelect(curr.code)}
                      className={`flex flex-col items-start rounded-none border p-3 text-left transition-colors ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                          : 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-mono text-xs font-extrabold text-slate-900">
                          <CurrencyFlag countryCode={curr.countryCode} label={`${curr.name} flag`} />
                          {curr.code}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {curr.symbol}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] font-semibold text-slate-700">
                        {curr.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        ₦50,000 ≈ {formatCurrency(50000, curr.code)}
                      </p>
                    </button>
                  )
                })}
              </div>

              <p className="rounded-none border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                Conversion uses approximate reference rates relative to Nigerian Naira (NGN) for UI display and calculation preview. Checkout settlements remain authoritative on the backend.
              </p>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Shipping &amp; Fulfilment
                </h2>
                <p className="text-xs text-slate-500">
                  Set customer-facing delivery estimate windows for Nigeria-stocked vs China-sourced items.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ng-dispatch" className="mb-1 block text-xs font-bold text-slate-700">
                    Nigeria Stocked Estimate
                  </label>
                  <input
                    id="ng-dispatch"
                    type="text"
                    value={ngDispatchDays}
                    onChange={(e) => setNgDispatchDays(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="free-shipping-min" className="mb-1 block text-xs font-bold text-slate-700">
                    Free Shipping Threshold (Base NGN)
                  </label>
                  <input
                    id="free-shipping-min"
                    type="number"
                    min="0"
                    value={freeShippingMin}
                    onChange={(e) => setFreeShippingMin(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                  <p className="mt-1 text-[10.5px] text-slate-500">
                    Shown as: <strong className="text-slate-800">{formatCurrency(Number(freeShippingMin) || 0)}</strong>
                  </p>
                </div>
                <div>
                  <label htmlFor="cn-air" className="mb-1 block text-xs font-bold text-slate-700">
                    China Air Freight Estimate
                  </label>
                  <input
                    id="cn-air"
                    type="text"
                    value={cnAirDays}
                    onChange={(e) => setCnAirDays(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cn-sea" className="mb-1 block text-xs font-bold text-slate-700">
                    China Sea Freight Estimate
                  </label>
                  <input
                    id="cn-sea"
                    type="text"
                    value={cnSeaDays}
                    onChange={(e) => setCnSeaDays(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Admin Notification Preferences
                </h2>
                <p className="text-xs text-slate-500">
                  Choose which operational alerts are sent to administrators.
                </p>
              </div>

              <div className="divide-y divide-slate-200 rounded-none border border-slate-200">
                {[
                  {
                    id: 'new-order',
                    title: 'New customer orders',
                    desc: 'Alert operations when a paid order is ready for processing.',
                    checked: notifyNewOrder,
                    onChange: setNotifyNewOrder,
                  },
                  {
                    id: 'low-stock',
                    title: 'Low Nigeria warehouse stock',
                    desc: 'Warn when stocked SKUs fall below reorder thresholds.',
                    checked: notifyLowStock,
                    onChange: setNotifyLowStock,
                  },
                  {
                    id: 'payment-failed',
                    title: 'Failed or flagged orders',
                    desc: 'Notify operations when an order requires manual review.',
                    checked: notifyPaymentFailed,
                    onChange: setNotifyPaymentFailed,
                  },
                  {
                    id: 'shipment-delay',
                    title: 'Delayed consolidated shipments',
                    desc: 'Alert when a shipment misses its expected customs or arrival ETA.',
                    checked: notifyShipmentDelay,
                    onChange: setNotifyShipmentDelay,
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.title}</p>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                    <AdminToggle
                      id={item.id}
                      checked={item.checked}
                      onChange={(next) => item.onChange(next)}
                      toastLabel={item.title}
                      ariaLabel={item.title}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Security &amp; Session Controls
                </h2>
                <p className="text-xs text-slate-500">
                  Manage admin session defaults and authentication requirements.
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-none border border-slate-200 p-4">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Require 2FA for Admin Accounts
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Enforce multi-factor authentication on all privileged roles.
                  </p>
                </div>
                <AdminToggle
                  id="require-2fa"
                  checked={require2FA}
                  onChange={(next) => setRequire2FA(next)}
                  toastLabel="Require 2FA for Admin Accounts"
                  ariaLabel="Require 2FA for Admin Accounts"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="session-timeout" className="mb-1 block text-xs font-bold text-slate-700">
                    Idle Session Timeout (minutes)
                  </label>
                  <input
                    id="session-timeout"
                    type="number"
                    min="5"
                    max="480"
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="audit-retention" className="mb-1 block text-xs font-bold text-slate-700">
                    Activity Log Retention (days)
                  </label>
                  <input
                    id="audit-retention"
                    type="number"
                    min="30"
                    max="3650"
                    value={auditRetention}
                    onChange={(e) => setAuditRetention(e.target.value)}
                    className="h-10 w-full rounded-none border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Save Footer */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => {
                setStoreName('ShopEase Nigeria')
                setSupportEmail('support@shopease.ng')
                setSupportPhone('+234 800 000 0000')
                setTimezone('Africa/Lagos')
                setNgDispatchDays('1–3 business days')
                setCnAirDays('7–14 days')
                setCnSeaDays('21–35 days')
                setFreeShippingMin('50000')
                setNotifyNewOrder(true)
                setNotifyLowStock(true)
                setNotifyPaymentFailed(true)
                setNotifyShipmentDelay(true)
                setRequire2FA(true)
                setSessionTimeout('60')
                setAuditRetention('365')
                toast.success('Settings restored to default values.')
              }}
              className="inline-flex h-10 items-center rounded-none border border-slate-300 bg-white px-4 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 items-center gap-2 rounded-none bg-indigo-600 px-5 text-xs font-bold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
