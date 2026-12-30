import { create } from 'zustand'

interface WishlistState {
  productIds: string[]
  toggleItem: (productId: string) => void
  removeItem: (productId: string) => void
  clearWishlist: () => void
  isWishlisted: (productId: string) => boolean
  getCount: () => number
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  // Development-only initial saved items for previewing the wishlist UI.
  productIds: ['PRD-001', 'PRD-002'],

  toggleItem: (productId) => {
    set((state) => {
      const exists = state.productIds.includes(productId)
      return {
        productIds: exists
          ? state.productIds.filter((id) => id !== productId)
          : [...state.productIds, productId],
      }
    })
  },

  removeItem: (productId) => {
    set((state) => ({
      productIds: state.productIds.filter((id) => id !== productId),
    }))
  },

  clearWishlist: () => set({ productIds: [] }),

  isWishlisted: (productId) => get().productIds.includes(productId),

  getCount: () => get().productIds.length,
}))
