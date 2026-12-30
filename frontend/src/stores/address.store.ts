import { create } from 'zustand'

export type AddressType = 'home' | 'office' | 'other'

export interface SavedAddress {
  id: string
  label: string
  fullName: string
  phone: string
  type: AddressType
  street: string
  state: string
  city: string
  lga: string
  postalCode?: string
  instructions?: string
  isDefault: boolean
}

export type AddressInput = Omit<SavedAddress, 'id'>

interface AddressState {
  addresses: SavedAddress[]
  addAddress: (input: AddressInput) => SavedAddress
  updateAddress: (id: string, input: Partial<AddressInput>) => void
  deleteAddress: (id: string) => void
  setDefaultAddress: (id: string) => void
  getById: (id: string) => SavedAddress | undefined
}

const initialAddresses: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home Address',
    fullName: 'Bright Okafor',
    phone: '+234 700 123 4567',
    type: 'home',
    street: '12 Adekunle Fajuyi Street, Garki Area 1',
    state: 'FCT Abuja',
    city: 'Abuja',
    lga: 'Municipal Area Council',
    postalCode: '900001',
    instructions: 'Call on arrival at the gate.',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Office Address',
    fullName: 'Bright Okafor',
    phone: '+234 700 123 4567',
    type: 'office',
    street: '25 Wuse Zone 5',
    state: 'FCT Abuja',
    city: 'Abuja',
    lga: 'Municipal Area Council',
    postalCode: '900001',
    instructions: 'Drop at reception desk.',
    isDefault: false,
  },
  {
    id: 'addr-3',
    label: 'Secondary Address',
    fullName: 'Bright Okafor',
    phone: '+234 700 123 4567',
    type: 'other',
    street: '17 Bwari Road, Bwari',
    state: 'FCT Abuja',
    city: 'Bwari',
    lga: 'Bwari',
    postalCode: '900001',
    isDefault: false,
  },
]

export const useAddressStore = create<AddressState>((set, get) => ({
  addresses: initialAddresses,

  addAddress: (input) => {
    const newAddr: SavedAddress = {
      ...input,
      id: `addr-${Date.now()}`,
    }
    set((state) => {
      const makeDefault = input.isDefault || state.addresses.length === 0
      const existing = makeDefault
        ? state.addresses.map((a) => ({ ...a, isDefault: false }))
        : state.addresses
      return {
        addresses: [...existing, { ...newAddr, isDefault: makeDefault }],
      }
    })
    return newAddr
  },

  updateAddress: (id, input) => {
    set((state) => {
      const shouldBeDefault = input.isDefault === true
      return {
        addresses: state.addresses.map((addr) => {
          if (addr.id === id) {
            return { ...addr, ...input, isDefault: input.isDefault ?? addr.isDefault }
          }
          return shouldBeDefault ? { ...addr, isDefault: false } : addr
        }),
      }
    })
  },

  deleteAddress: (id) => {
    set((state) => {
      const remaining = state.addresses.filter((a) => a.id !== id)
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true }
      }
      return { addresses: remaining }
    })
  },

  setDefaultAddress: (id) => {
    set((state) => ({
      addresses: state.addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      })),
    }))
  },

  getById: (id) => get().addresses.find((a) => a.id === id),
}))
