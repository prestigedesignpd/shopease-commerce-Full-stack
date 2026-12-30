import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Briefcase,
  Check,
  Home,
  LayoutGrid,
  Lightbulb,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Save,
  User,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { accountApi } from '../../services/api/account.api'
import { useAddressStore, type AddressType } from '../../stores/address.store'
import type { NormalizedApiError } from '../../types/api'

const stateOptions: Record<string, { cities: string[]; lgas: string[] }> = {
  Lagos: {
    cities: ['Ikeja', 'Lekki', 'Victoria Island', 'Gbagada', 'Surulere'],
    lgas: ['Ikeja', 'Eti-Osa', 'Kosofe', 'Surulere', 'Lagos Mainland'],
  },
  'FCT Abuja': {
    cities: ['Abuja', 'Garki', 'Wuse', 'Bwari', 'Gwagwalada'],
    lgas: ['Municipal Area Council', 'Bwari', 'Gwagwalada', 'Kuje'],
  },
  Rivers: {
    cities: ['Port Harcourt', 'Obio-Akpor', 'Bonny'],
    lgas: ['Port Harcourt', 'Obio/Akpor', 'Eleme'],
  },
  Oyo: {
    cities: ['Ibadan', 'Ogbomosho', 'Oyo'],
    lgas: ['Ibadan North', 'Ibadan South-West', 'Egbeda'],
  },
  Kano: {
    cities: ['Kano', 'Fagge', 'Nassarawa'],
    lgas: ['Kano Municipal', 'Fagge', 'Nassarawa', 'Tarauni'],
  },
}

const stateNames = Object.keys(stateOptions)

export function AddressFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const existing = useAddressStore((state) => (id ? state.getById(id) : undefined))
  const addAddress = useAddressStore((state) => state.addAddress)
  const updateAddress = useAddressStore((state) => state.updateAddress)

  const [fullName, setFullName] = useState(existing?.fullName ?? '')
  const [phone, setPhone] = useState(existing?.phone ?? '')
  const [type, setType] = useState<AddressType>(existing?.type ?? 'home')
  const [street, setStreet] = useState(existing?.street ?? '')
  const [selectedState, setSelectedState] = useState(existing?.state ?? 'Lagos')
  const [city, setCity] = useState(
    existing?.city ?? stateOptions[existing?.state ?? 'Lagos'].cities[0]
  )
  const [lga, setLga] = useState(
    existing?.lga ?? stateOptions[existing?.state ?? 'Lagos'].lgas[0]
  )
  const [postalCode, setPostalCode] = useState(existing?.postalCode ?? '')
  const [instructions, setInstructions] = useState(existing?.instructions ?? '')
  const [isDefault, setIsDefault] = useState(existing?.isDefault ?? false)

  const handleStateChange = (nextState: string) => {
    setSelectedState(nextState)
    const opts = stateOptions[nextState]
    if (opts) {
      setCity(opts.cities[0])
      setLga(opts.lgas[0])
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!fullName.trim() || !phone.trim() || !street.trim()) {
      toast.error('Please fill in all required fields marked with *.')
      return
    }

    const payload = {
      label: type === 'home' ? 'Home Address' : type === 'office' ? 'Office Address' : 'Other Address',
      fullName: fullName.trim(),
      phone: phone.trim(),
      type,
      street: street.trim(),
      state: selectedState,
      city,
      lga,
      postalCode: postalCode.trim() || undefined,
      instructions: instructions.trim() || undefined,
      isDefault,
    }

    try {
      if (env.isApiMode) {
        if (isEditing && id) {
          await accountApi.updateAddress(id, payload)
          toast.success('Address updated successfully')
        } else {
          await accountApi.createAddress(payload)
          toast.success('New delivery address saved')
        }
        navigate('/account/addresses')
        return
      }
      if (isEditing && id) {
        updateAddress(id, payload)
        toast.success('Address updated successfully')
      } else {
        addAddress(payload)
        toast.success('New delivery address saved')
      }
      navigate('/account/addresses')
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to save address.')
    }
  }

  const activeStateOpts = stateOptions[selectedState] ?? stateOptions.Lagos

  return (
    <div>
      {/* Back link */}
      <Link
        to="/account/addresses"
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#FF6B1A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Addresses</span>
      </Link>

      {/* Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#151B26]">
          {isEditing ? 'Edit Address' : 'Add New Address'}
        </h1>
        <p className="mt-0.5 text-xs text-[#6B7280] sm:text-sm">
          Enter your delivery address details
        </p>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_240px]">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6"
        >
          {/* Row 1: Full Name + Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="addr-fullname"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#151B26]"
              >
                <User className="h-3.5 w-3.5 text-[#152C5B]" />
                <span>
                  Full Name <span className="text-[#DC2626]">*</span>
                </span>
              </label>
              <input
                id="addr-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Bright Okafor"
                className="h-10 w-full rounded-sm border border-[#D1D5DB] px-3 text-sm text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/15"
              />
            </div>

            <div>
              <label
                htmlFor="addr-phone"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#151B26]"
              >
                <Phone className="h-3.5 w-3.5 text-[#152C5B]" />
                <span>
                  Phone Number <span className="text-[#DC2626]">*</span>
                </span>
              </label>
              <input
                id="addr-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 700 123 4567"
                className="h-10 w-full rounded-sm border border-[#D1D5DB] px-3 text-sm text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/15"
              />
              <p className="mt-1 text-[10.5px] text-[#6B7280]">
                Format: +234XXXXXXXXXX
              </p>
            </div>
          </div>

          {/* Row 2: Address Type Pills */}
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#151B26]">
              <MapPin className="h-3.5 w-3.5 text-[#152C5B]" />
              <span>
                Address Type <span className="text-[#DC2626]">*</span>
              </span>
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { value: 'home' as const, label: 'Home', icon: Home },
                  { value: 'office' as const, label: 'Office', icon: Briefcase },
                  { value: 'other' as const, label: 'Other', icon: LayoutGrid },
                ] as const
              ).map((option) => {
                const Icon = option.icon
                const isActive = type === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setType(option.value)}
                    aria-pressed={isActive}
                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-full border text-xs font-bold transition-all ${
                      isActive
                        ? 'border-[#FF6B1A] bg-[#FFF4EC] text-[#FF6B1A] ring-1 ring-[#FF6B1A]'
                        : 'border-[#D1D5DB] bg-white text-[#151B26] hover:border-[#FFC5A0]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{option.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Row 3: Street Address */}
          <div>
            <label
              htmlFor="addr-street"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#151B26]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#152C5B]" />
              <span>
                Street Address <span className="text-[#DC2626]">*</span>
              </span>
            </label>
            <input
              id="addr-street"
              type="text"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="12 Adekunle Fajuyi Street"
              className="h-10 w-full rounded-sm border border-[#D1D5DB] px-3 text-sm text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/15"
            />
          </div>

          {/* Row 4: State / City / LGA */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="addr-state"
                className="mb-1.5 block text-xs font-bold text-[#151B26]"
              >
                State <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="addr-state"
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="h-10 w-full rounded-sm border border-[#D1D5DB] bg-white px-3 text-sm text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
              >
                {stateNames.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="addr-city"
                className="mb-1.5 block text-xs font-bold text-[#151B26]"
              >
                City <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="addr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-10 w-full rounded-sm border border-[#D1D5DB] bg-white px-3 text-sm text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
              >
                {activeStateOpts.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="addr-lga"
                className="mb-1.5 block text-xs font-bold text-[#151B26]"
              >
                LGA <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="addr-lga"
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                className="h-10 w-full rounded-sm border border-[#D1D5DB] bg-white px-3 text-sm text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
              >
                {activeStateOpts.lgas.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 5: Postal Code */}
          <div>
            <label
              htmlFor="addr-postal"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#151B26]"
            >
              <Mail className="h-3.5 w-3.5 text-[#152C5B]" />
              <span>
                Postal Code <span className="font-normal text-[#6B7280]">(Optional)</span>
              </span>
            </label>
            <input
              id="addr-postal"
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="100271"
              className="h-10 w-full rounded-sm border border-[#D1D5DB] px-3 text-sm text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>

          {/* Row 6: Delivery Instructions */}
          <div>
            <label
              htmlFor="addr-notes"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#151B26]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#152C5B]" />
              <span>
                Delivery Instructions{' '}
                <span className="font-normal text-[#6B7280]">(Optional)</span>
              </span>
            </label>
            <textarea
              id="addr-notes"
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Any special delivery instructions..."
              className="w-full rounded-sm border border-[#D1D5DB] p-3 text-sm text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>

          {/* Default Checkbox */}
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1F242D]">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-[#D1D5DB] accent-[#FF6B1A]"
            />
            <span>Set as default address</span>
          </label>

          {/* Bottom Actions */}
          <div className="flex items-center justify-between gap-3 border-t border-[#F3F4F6] pt-4">
            <Link
              to="/account/addresses"
              className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-[#152C5B] bg-white px-5 text-xs font-bold text-[#152C5B] transition-colors hover:bg-[#F4F7FC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Cancel</span>
            </Link>

            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-sm bg-[#FF6B1A] px-6 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
            >
              <Save className="h-4 w-4" />
              <span>Save Address</span>
            </button>
          </div>
        </form>

        {/* Right Info Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-md border border-[#DBEAFE] bg-[#F4F7FC] p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#151B26]">
              <Lightbulb className="h-4 w-4 text-[#152C5B]" />
              <span>Delivery Tips</span>
            </h2>
            <ul className="space-y-2.5 text-xs text-[#374151]">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" strokeWidth={2.75} />
                <span>Provide your complete address for faster delivery.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" strokeWidth={2.75} />
                <span>Use a valid Nigerian phone number.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" strokeWidth={2.75} />
                <span>You can edit or delete this address later.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-md border border-[#EAECF0] bg-[#F8FAFC] p-5 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#152C5B] shadow-xs">
              <Lock className="h-5 w-5" />
            </span>
            <p className="mt-3 text-xs font-semibold text-[#151B26]">
              Your information is secure and protected.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
