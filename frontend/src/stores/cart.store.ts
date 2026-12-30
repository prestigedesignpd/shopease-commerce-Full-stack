import { create } from 'zustand'
import type { MockProduct } from '../data/mock/products.mock'

export const FREE_SHIPPING_THRESHOLD = 30000
export const STANDARD_SHIPPING_FEE = 1500

export interface CartItem {
  product: MockProduct
  quantity: number
  selectedColor: string
  selected: boolean
}

interface CartTotals {
  selectedCount: number
  listSubtotal: number
  saleSubtotal: number
  productDiscount: number
  promoDiscount: number
  shippingFee: number
  amountToFreeShipping: number
  total: number
}

interface CartState {
  items: CartItem[]
  isDrawerOpen: boolean
  promoCode: string | null
  promoPercent: number

  openDrawer: () => void
  closeDrawer: () => void
  toggleDrawer: () => void

  addItem: (
    product: MockProduct,
    quantity?: number,
    options?: { selectedColor?: string; openDrawer?: boolean }
  ) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  toggleSelectItem: (productId: string) => void
  toggleSelectAll: (selected: boolean) => void
  removeSelected: () => void
  clearCart: () => void

  applyPromoCode: (code: string) => { ok: boolean; message: string }
  clearPromoCode: () => void
  getTotals: (onlySelected?: boolean) => CartTotals
}

const VALID_PROMOS: Record<string, number> = {
  EASE10: 10,
  WELCOME5: 5,
  SHOPEASE15: 15,
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isDrawerOpen: false,
  promoCode: null,
  promoPercent: 0,

  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

  addItem: (product, quantity = 1, options) => {
    const color = options?.selectedColor ?? 'Default'
    set((state) => {
      const existing = state.items.find((item) => item.product.id === product.id)
      const nextItems = existing
        ? state.items.map((item) =>
            item.product.id === product.id
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                  selectedColor: options?.selectedColor ?? item.selectedColor,
                  selected: true,
                }
              : item
          )
        : [
            ...state.items,
            { product, quantity, selectedColor: color, selected: true },
          ]
      return {
        items: nextItems,
        isDrawerOpen: options?.openDrawer ?? state.isDrawerOpen,
      }
    })
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }))
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId)
      return
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      ),
    }))
  },

  toggleSelectItem: (productId) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId
          ? { ...item, selected: !item.selected }
          : item
      ),
    }))
  },

  toggleSelectAll: (selected) => {
    set((state) => ({
      items: state.items.map((item) => ({ ...item, selected })),
    }))
  },

  removeSelected: () => {
    set((state) => ({
      items: state.items.filter((item) => !item.selected),
    }))
  },

  clearCart: () => set({ items: [], promoCode: null, promoPercent: 0 }),

  applyPromoCode: (rawCode) => {
    const code = rawCode.trim().toUpperCase()
    if (!code) {
      return { ok: false, message: 'Enter a promo code.' }
    }
    const percent = VALID_PROMOS[code]
    if (!percent) {
      return {
        ok: false,
        message: 'Invalid code. Try EASE10 for a 10% preview discount.',
      }
    }
    set({ promoCode: code, promoPercent: percent })
    return { ok: true, message: `${code} applied (${percent}% preview discount)` }
  },

  clearPromoCode: () => set({ promoCode: null, promoPercent: 0 }),

  getTotals: (onlySelected = true) => {
    const { items, promoPercent } = get()
    const target = onlySelected ? items.filter((i) => i.selected) : items
    const selectedCount = target.reduce((sum, i) => sum + i.quantity, 0)
    const saleSubtotal = target.reduce(
      (sum, i) => sum + i.product.price * i.quantity,
      0
    )
    const listSubtotal = target.reduce(
      (sum, i) =>
        sum +
        Math.max(i.product.originalPrice, i.product.price) * i.quantity,
      0
    )
    const productDiscount = Math.max(0, listSubtotal - saleSubtotal)
    const promoDiscount = Math.round((saleSubtotal * promoPercent) / 100)
    const afterPromo = Math.max(0, saleSubtotal - promoDiscount)
    const shippingFee =
      afterPromo === 0 || afterPromo >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE
    const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterPromo)
    const total = afterPromo + shippingFee

    return {
      selectedCount,
      listSubtotal,
      saleSubtotal,
      productDiscount,
      promoDiscount,
      shippingFee,
      amountToFreeShipping,
      total,
    }
  },
}))
