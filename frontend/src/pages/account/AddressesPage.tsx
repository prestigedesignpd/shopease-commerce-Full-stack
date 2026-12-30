import { useEffect, useState } from 'react'
import {
  Briefcase,
  Home,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { accountApi } from '../../services/api/account.api'
import { useAddressStore, type AddressType, type SavedAddress } from '../../stores/address.store'
import type { NormalizedApiError } from '../../types/api'

const typeIconMap: Record<AddressType, typeof Home> = {
  home: Home,
  office: Briefcase,
  other: MapPin,
}

export function AddressesPage() {
  const localAddresses = useAddressStore((state) => state.addresses)
  const localDelete = useAddressStore((state) => state.deleteAddress)
  const localSetDefault = useAddressStore((state) => state.setDefaultAddress)
  const [liveAddresses, setLiveAddresses] = useState<SavedAddress[] | null>(null)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    accountApi
      .listAddresses()
      .then((rows) => {
        if (!active) return
        const mapped = (
          rows as Array<{
            id: string
            label: string
            full_name: string
            phone: string
            street: string
            city: string
            lga?: string | null
            state: string
            type?: AddressType
            is_default?: boolean
          }>
        ).map((r) => ({
          id: r.id,
          label: r.label,
          fullName: r.full_name,
          phone: r.phone,
          street: r.street,
          city: r.city,
          lga: r.lga ?? r.city,
          state: r.state,
          type: (r.type ?? 'home') as AddressType,
          isDefault: Boolean(r.is_default),
        }))
        setLiveAddresses(mapped)
      })
      .catch(() => {
        setLiveAddresses([])
      })
    return () => {
      active = false
    }
  }, [])

  const addresses = env.isApiMode && liveAddresses !== null ? liveAddresses : localAddresses

  const setDefaultAddress = async (id: string) => {
    if (env.isApiMode) {
      try {
        await accountApi.setDefaultAddress(id)
        setLiveAddresses((prev) =>
          (prev ?? []).map((a) => ({ ...a, isDefault: a.id === id }))
        )
        toast.success('Default address updated.')
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Failed to update default address.')
      }
      return
    }
    localSetDefault(id)
  }

  const handleDelete = async (id: string, name: string) => {
    if (env.isApiMode) {
      try {
        await accountApi.deleteAddress(id)
        setLiveAddresses((prev) => (prev ?? []).filter((a) => a.id !== id))
        toast.success(`Removed address for ${name}`)
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Failed to remove address.')
      }
      return
    }
    localDelete(id)
    toast.success(`Removed address for ${name}`)
  }

  return (
    <div>
      {/* Compact Header Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-semibold tracking-tight text-[#151B26]">
            My Addresses
          </h1>
          <span className="text-xs text-[#6B7280]">({addresses.length})</span>
        </div>

        <Link
          to="/account/addresses/new"
          className="inline-flex h-8.5 items-center gap-1.5 rounded-sm bg-[#111827] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#1F2937]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Address</span>
        </Link>
      </div>

      {/* Compact List Form */}
      {addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
          <MapPin className="mb-2 h-8 w-8 text-[#94A3B8]" />
          <h2 className="text-sm font-semibold text-[#151B26]">
            No saved addresses yet
          </h2>
          <p className="mt-1 max-w-sm text-xs text-[#6B7280]">
            Add a delivery address so you can check out faster on your next order.
          </p>
          <Link
            to="/account/addresses/new"
            className="mt-4 inline-flex h-8.5 items-center gap-1.5 rounded-sm bg-[#111827] px-4 text-xs font-medium text-white hover:bg-[#1F2937]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Address</span>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
          <ul className="divide-y divide-[#F1F5F9]">
            {addresses.map((addr) => {
              const Icon = typeIconMap[addr.type]
              return (
                <li
                  key={addr.id}
                  className="flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-[#FAFAFC] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm ring-1 ${
                        addr.isDefault
                          ? 'bg-[#FFF4EC] text-[#FF6B1A] ring-[#FFD6BC]'
                          : 'bg-[#F8FAFC] text-[#4B5563] ring-[#E5E7EB]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#151B26]">
                          {addr.fullName}
                        </span>
                        <span className="rounded-sm bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563] capitalize">
                          {addr.type}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded-sm bg-[#FFF4EC] px-1.5 py-0.5 text-[10px] font-medium text-[#FF6B1A]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[#4B5563]">
                        {addr.street}, {addr.city}, {addr.state}
                        {addr.postalCode ? `, ${addr.postalCode}` : ''}, Nigeria
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#6B7280]">
                        <Phone className="h-3 w-3" />
                        <span>{addr.phone}</span>
                      </p>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex shrink-0 items-center gap-2 text-xs">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => {
                          setDefaultAddress(addr.id)
                          toast.success('Default delivery address updated')
                        }}
                        className="rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#374151] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                      >
                        Set default
                      </button>
                    )}
                    <Link
                      to={`/account/addresses/${addr.id}/edit`}
                      aria-label={`Edit address for ${addr.fullName}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#111827] hover:text-[#111827]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(addr.id, addr.fullName)}
                      aria-label={`Delete address for ${addr.fullName}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#DC2626] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
