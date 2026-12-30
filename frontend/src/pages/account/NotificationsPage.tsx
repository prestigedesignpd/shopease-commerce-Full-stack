import { useEffect, useState } from 'react'
import {
  Bell,
  Check,
  Gift,
  Mail,
  Megaphone,
  MessageSquare,
  Percent,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { accountApi } from '../../services/api/account.api'
import { usePreferencesStore } from '../../stores/preferences.store'

interface NotificationItem {
  id: string
  title: string
  message: string
  timeAgo: string
  isRead: boolean
  type: 'delivered' | 'offer' | 'shipped' | 'welcome' | 'price-drop'
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Order Delivered',
    message: 'Your order #SE202511090842 has been delivered.',
    timeAgo: '2h ago',
    isRead: false,
    type: 'delivered',
  },
  {
    id: 'n-2',
    title: 'Special Offer: 20% OFF',
    message: 'Get 20% OFF on selected items this weekend.',
    timeAgo: '1d ago',
    isRead: false,
    type: 'offer',
  },
  {
    id: 'n-3',
    title: 'Order Shipped',
    message: 'Your order #SE202511070745 is now in transit.',
    timeAgo: '2d ago',
    isRead: true,
    type: 'shipped',
  },
  {
    id: 'n-4',
    title: 'Welcome to ShopEase',
    message: 'Thanks for joining ShopEase. Track orders and save favorites anytime.',
    timeAgo: '3d ago',
    isRead: true,
    type: 'welcome',
  },
  {
    id: 'n-5',
    title: 'Price Drop Alert',
    message: 'An item in your wishlist is now discounted.',
    timeAgo: '4d ago',
    isRead: true,
    type: 'price-drop',
  },
]

const iconStyleMap: Record<
  NotificationItem['type'],
  { icon: typeof ShoppingBag; bg: string; text: string }
> = {
  delivered: { icon: ShoppingBag, bg: 'bg-[#FFF4EC]', text: 'text-[#FF6B1A]' },
  offer: { icon: Percent, bg: 'bg-[#EFF6FF]', text: 'text-[#2563EB]' },
  shipped: { icon: Truck, bg: 'bg-[#ECFDF5]', text: 'text-[#16A34A]' },
  welcome: { icon: Gift, bg: 'bg-[#F5F3FF]', text: 'text-[#7C3AED]' },
  'price-drop': { icon: Tag, bg: 'bg-[#FFF7ED]', text: 'text-[#EA580C]' },
}

function SmallToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-[#FF6B1A]' : 'bg-[#D1D5DB]'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  )
}

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>(
    env.isApiMode ? [] : initialNotifications
  )
  const { emailNotifications, smsNotifications, marketingEmails, setPref } =
    usePreferencesStore()

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    accountApi
      .listNotifications()
      .then((rows) => {
        if (!active) return
        const mapped = (
          rows as Array<{
            id: string
            title: string
            message: string
            type?: string
            is_read?: boolean
            created_at?: string
          }>
        ).map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          timeAgo: n.created_at
            ? new Date(n.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : 'Recent',
          isRead: Boolean(n.is_read),
          type: (
            n.type === 'delivered' || n.type === 'offer' || n.type === 'shipped' || n.type === 'price-drop'
              ? n.type
              : 'welcome'
          ) as NotificationItem['type'],
        }))
        setItems(mapped)
      })
      .catch(() => {
        setItems([])
      })
    return () => {
      active = false
    }
  }, [])

  const unreadCount = items.filter((n) => !n.isRead).length

  const markAsRead = (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
  }

  const markAllRead = async () => {
    if (env.isApiMode) {
      await accountApi.markAllNotificationsRead().catch(() => undefined)
    }
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
    toast.success('All notifications marked as read')
  }

  const clearAll = () => {
    setItems([])
    toast.success('All notifications cleared')
  }

  return (
    <div>
      {/* Compact Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-semibold tracking-tight text-[#151B26]">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <span className="text-xs font-medium text-[#FF6B1A]">
              ({unreadCount} unread)
            </span>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-[#374151] hover:text-[#FF6B1A]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 text-[#6B7280] hover:text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      {/* Compact Preferences Strip */}
      <section className="mb-4 grid grid-cols-1 divide-y divide-[#F1F5F9] rounded-md border border-[#E5E7EB] bg-[#F8FAFC] md:grid-cols-3 md:divide-x md:divide-y-0">
        {[
          { key: 'emailNotifications' as const, icon: Mail, label: 'Email Alerts', checked: emailNotifications },
          { key: 'smsNotifications' as const, icon: MessageSquare, label: 'SMS Updates', checked: smsNotifications },
          { key: 'marketingEmails' as const, icon: Megaphone, label: 'Deals & Promos', checked: marketingEmails },
        ].map(({ key, icon: Icon, label, checked }) => (
          <div key={key} className="flex items-center justify-between gap-2 px-4 py-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#374151]">
              <Icon className="h-3.5 w-3.5 text-[#6B7280]" />
              {label}
            </span>
            <SmallToggle
              checked={checked}
              onChange={(v) => setPref(key, v)}
              label={`Toggle ${label}`}
            />
          </div>
        ))}
      </section>

      {/* Notifications List */}
      <section className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
        {items.length === 0 ? (
          <div className="py-10 text-center">
            <Bell className="mx-auto h-7 w-7 text-[#9CA3AF]" />
            <p className="mt-2 text-xs font-semibold text-[#1F242D]">All caught up</p>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              You have no notifications right now.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9]">
            {items.map((item) => {
              const style = iconStyleMap[item.type]
              const Icon = style.icon
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAFAFC] ${
                      !item.isRead ? 'bg-[#FFFBF8]' : ''
                    }`}
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm ${style.bg} ${style.text}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-xs ${!item.isRead ? 'font-semibold text-[#151B26]' : 'font-medium text-[#374151]'}`}>
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-[#6B7280]">{item.message}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5 text-[11px] text-[#9CA3AF]">
                      <span>{item.timeAgo}</span>
                      {!item.isRead && (
                        <span className="h-2 w-2 rounded-full bg-[#FF6B1A]" aria-label="Unread" />
                      )}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
