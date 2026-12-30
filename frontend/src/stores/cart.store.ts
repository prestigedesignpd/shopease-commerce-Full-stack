import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { MockProduct } from '../data/mock/products.mock'

export const FREE_SHIPPING_THRESHOLD = 30000
export const STANDARD_SHIPPING_FEE = 2000
const MAX_ITEM_QUANTITY = 99
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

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
  /** Keeps persisted cart items up to date with live Supabase pricing/metadata and drops stale preview items. */
  syncWithLiveCatalog: (liveProducts: readonly MockProduct[]) => void

  applyPromoCode: (code: string) => { ok: boolean; message: string }
  clearPromoCode: () => void
  getTotals: (onlySelected?: boolean) => CartTotals
}

const VALID_PROMOS: Record<string, number> = {
  EASE10: 10,
  WELCOME5: 5,
  SHOPEASE15: 15,
}

function clampQty(value: number): number {
  const n = Math.floor(Number(value) || 0)
  return Math.min(MAX_ITEM_QUANTITY, Math.max(1, n))
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      promoCode: null,
      promoPercent: 0,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      addItem: (product, quantity = 1, options) => {
        const color = options?.selectedColor ?? 'Default'
        const safeAdd = clampQty(quantity)
        set((state) => {
          const existing = state.items.find((item) => item.product.id === product.id)
          const nextItems = existing
            ? state.items.map((item) =>
                item.product.id === product.id
                  ? {
                      ...item,
                      product,
                      quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + safeAdd),
                      selectedColor: options?.selectedColor ?? item.selectedColor,
                      selected: true,
                    }
                  : item
              )
            : [
                ...state.items,
                { product, quantity: safeAdd, selectedColor: color, selected: true },
              ]
          return {
            items: nextItems,
            isDrawerOpen: options?.openDrawer ?? state.isDrawerOpen,
          }
        })
      },

      removeItem: (productId) => {
        set((state) => {
          const nextItems = state.items.filter((item) => item.product.id !== productId)
          return {
            items: nextItems,
            ...(nextItems.length === 0 ? { promoCode: null, promoPercent: 0 } : {}),
          }
        })
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        const safeQty = clampQty(quantity)
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity: safeQty } : item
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
        set((state) => {
          const nextItems = state.items.filter((item) => !item.selected)
          return {
            items: nextItems,
            ...(nextItems.length === 0 ? { promoCode: null, promoPercent: 0 } : {}),
          }
        })
      },

      clearCart: () => set({ items: [], promoCode: null, promoPercent: 0 }),

      syncWithLiveCatalog: (liveProducts) => {
        if (!liveProducts || liveProducts.length === 0) return
        const byId = new Map(liveProducts.map((p) => [p.id, p]))
        set((state) => {
          if (state.items.length === 0) return state
          const nextItems: CartItem[] = []
          for (const item of state.items) {
            if (!UUID_REGEX.test(item.product.id)) {
              // Drop legacy non-UUID preview items when live Supabase catalog is active
              continue
            }
            const fresh = byId.get(item.product.id)
            if (fresh) {
              nextItems.push({ ...item, product: fresh })
            } else {
              nextItems.push(item)
            }
          }
          if (nextItems.length === 0) {
            return { items: [], promoCode: null, promoPercent: 0 }
          }
          return { items: nextItems }
        })
      },

      applyPromoCode: (rawCode) => {
        const code = rawCode.trim().toUpperCase()
        if (!code) {
          return { ok: false, message: 'Enter a promo code.' }
        }
        const percent = VALID_PROMOS[code]
        if (!percent) {
          return {
            ok: false,
            message: 'Invalid code. Try WELCOME5 or EASE10.',
          }
        }
        set({ promoCode: code, promoPercent: percent })
        return { ok: true, message: `${code} applied (${percent}% off)` }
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
    }),
    {
      name: 'shopease-cart-v1',
      // Persist items and promo code across refreshes, never keep the drawer forced open
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
        promoPercent: state.promoPercent,
      }),
    }
  )
)
