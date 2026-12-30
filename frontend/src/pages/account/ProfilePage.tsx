import { useRef, useState, type ChangeEvent } from 'react'
import {
  Camera,
  CheckCircle2,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { accountApi } from '../../services/api/account.api'
import {
  usePreferencesStore,
  type NotificationPrefs,
} from '../../stores/preferences.store'
import { useAuthStore } from '../../stores/auth.store'
import type { NormalizedApiError } from '../../types/api'

function ToggleSwitch({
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

export function ProfilePage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const storedPrefs = usePreferencesStore()
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)

  const [fullName, setFullName] = useState(user?.fullName ?? 'Bright Okafor')
  const [phone, setPhone] = useState(user?.phone ?? '+234 700 123 4567')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null)
  const [draftPrefs, setDraftPrefs] = useState<NotificationPrefs>({
    emailNotifications: storedPrefs.emailNotifications,
    smsNotifications: storedPrefs.smsNotifications,
    marketingEmails: storedPrefs.marketingEmails,
  })

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (env.isApiMode) {
      try {
        const updated = (await accountApi.uploadAvatar(file)) as { avatarUrl?: string | null }
        if (updated?.avatarUrl) {
          setAvatarUrl(updated.avatarUrl)
          updateProfile({ avatarUrl: updated.avatarUrl })
        }
        toast.success('Profile photo updated!')
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Failed to upload avatar.')
      }
      return
    }
    const url = URL.createObjectURL(file)
    setAvatarUrl(url)
    toast.success('Profile photo preview updated')
  }

  const handleSave = async () => {
    if (!fullName.trim()) {
      toast.error('Full name is required.')
      return
    }
    try {
      if (env.isApiMode) {
        await accountApi.updateProfile({
          fullName: fullName.trim(),
          phone: phone.trim() || null,
          emailNotifications: draftPrefs.emailNotifications,
          smsNotifications: draftPrefs.smsNotifications,
          marketingEmails: draftPrefs.marketingEmails,
        })
      }
      storedPrefs.setAll(draftPrefs)
      updateProfile({ fullName: fullName.trim(), phone: phone.trim(), avatarUrl })
      toast.success('Profile changes saved')
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to save profile changes.')
    }
  }

  const handleCancel = () => {
    setFullName(user?.fullName ?? 'Bright Okafor')
    setPhone(user?.phone ?? '+234 700 123 4567')
    setAvatarUrl(user?.avatarUrl ?? null)
    setDraftPrefs({
      emailNotifications: storedPrefs.emailNotifications,
      smsNotifications: storedPrefs.smsNotifications,
      marketingEmails: storedPrefs.marketingEmails,
    })
    toast.info('Changes reverted')
  }

  return (
    <div>
      {/* Compact Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#151B26]">
            My Profile
          </h1>
          <p className="text-xs text-[#6B7280]">
            Manage your personal details and communication preferences
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCancel}
            className="h-8.5 rounded-sm border border-[#D1D5DB] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-sm bg-[#FF6B1A] px-3.5 text-xs font-medium text-white hover:bg-[#E85A0D]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          {/* Personal Information */}
          <section className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <h2 className="mb-3 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
              Personal Information
            </h2>

            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              {/* Compact Avatar */}
              <div className="flex shrink-0 flex-col items-center">
                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#F1F5F9] text-[#152C5B]">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile avatar preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-10 w-10" />
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload new profile photo"
                    className="absolute right-0 bottom-0 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#151B26] shadow-sm ring-1 ring-[#E5E7EB] hover:text-[#FF6B1A]"
                  >
                    <Camera className="h-3 w-3" />
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </div>

              {/* Fields */}
              <div className="grid w-full flex-1 grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="profile-fullname" className="mb-1 block font-medium text-[#374151]">
                    Full Name
                  </label>
                  <input
                    id="profile-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="profile-email" className="mb-1 block font-medium text-[#374151]">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={user?.email ?? 'bright@example.com'}
                    disabled
                    className="h-9 w-full cursor-not-allowed rounded-sm border border-[#E5E7EB] bg-[#F8FAFC] px-3 text-xs text-[#6B7280]"
                  />
                </div>

                <div>
                  <label htmlFor="profile-phone" className="mb-1 block font-medium text-[#374151]">
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Preferences */}
          <section className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <h2 className="mb-2 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
              Communication Preferences
            </h2>
            <div className="divide-y divide-[#F1F5F9]">
              {[
                {
                  key: 'emailNotifications' as const,
                  icon: Mail,
                  title: 'Email Notifications',
                  desc: 'Order confirmations, tracking updates, and receipts',
                },
                {
                  key: 'smsNotifications' as const,
                  icon: MessageSquare,
                  title: 'SMS Notifications',
                  desc: 'Delivery day alerts via SMS',
                },
                {
                  key: 'marketingEmails' as const,
                  icon: Megaphone,
                  title: 'Marketing Emails',
                  desc: 'Seasonal sales, coupons, and new arrivals',
                },
              ].map(({ key, icon: Icon, title, desc }) => (
                <div key={key} className="flex items-center justify-between gap-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-[#6B7280]" />
                    <div>
                      <p className="text-xs font-medium text-[#151B26]">{title}</p>
                      <p className="text-[11px] text-[#6B7280]">{desc}</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={draftPrefs[key]}
                    onChange={(v) => setDraftPrefs((p) => ({ ...p, [key]: v }))}
                    label={`Toggle ${title.toLowerCase()}`}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Security Summary */}
        <aside>
          <section className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <h2 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#151B26]" />
              <span>Security</span>
            </h2>
            <div className="divide-y divide-[#F1F5F9] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-[#6B7280]" />
                  <div>
                    <p className="font-medium text-[#151B26]">Password</p>
                    <p className="text-[10.5px] tracking-widest text-[#9CA3AF]">••••••••</p>
                  </div>
                </div>
                <Link
                  to="/reset-password"
                  className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#E5E7EB] px-2.5 text-[11px] font-medium text-[#374151] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Change</span>
                </Link>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2 font-medium text-[#151B26]">
                  <Mail className="h-3.5 w-3.5 text-[#6B7280]" />
                  Email
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2 font-medium text-[#151B26]">
                  <Phone className="h-3.5 w-3.5 text-[#6B7280]" />
                  Phone
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
