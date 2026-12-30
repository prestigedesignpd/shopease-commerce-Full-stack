import type { ApiResponse } from '../../types/api'
import { apiClient } from './client'
import { API_ENDPOINTS } from './endpoints'

export const accountApi = {
  async getOverview() {
    const res = await apiClient.get<
      ApiResponse<{
        totalOrders: number
        inTransitOrders: number
        wishlistCount: number
        reviewCount: number
        unreadNotifications: number
      }>
    >('/account/overview')
    return res.data.data
  },

  async getProfile() {
    const res = await apiClient.get<ApiResponse<{ user: unknown }>>(API_ENDPOINTS.account.profile)
    return res.data.data.user
  },

  async updateProfile(payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ user: unknown }>>(
      API_ENDPOINTS.account.profile,
      payload
    )
    return res.data.data.user
  },

  async uploadAvatar(file: File) {
    const formData = new FormData()
    formData.append('avatar', file)
    const res = await apiClient.post<ApiResponse<{ user: unknown }>>(
      '/account/profile/avatar',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return res.data.data.user
  },

  async changePassword(payload: { currentPassword: string; newPassword: string }) {
    const res = await apiClient.post<ApiResponse<{ updated: boolean }>>(
      '/account/change-password',
      payload
    )
    return res.data.data
  },

  async listAddresses() {
    const res = await apiClient.get<ApiResponse<{ addresses: unknown[] }>>(
      API_ENDPOINTS.account.addresses
    )
    return res.data.data.addresses
  },

  async createAddress(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ address: unknown }>>(
      API_ENDPOINTS.account.addresses,
      payload
    )
    return res.data.data.address
  },

  async updateAddress(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ address: unknown }>>(
      API_ENDPOINTS.account.addressById(id),
      payload
    )
    return res.data.data.address
  },

  async deleteAddress(id: string) {
    await apiClient.delete(API_ENDPOINTS.account.addressById(id))
  },

  async setDefaultAddress(id: string) {
    const res = await apiClient.post<ApiResponse<{ address: unknown }>>(
      `${API_ENDPOINTS.account.addressById(id)}/default`
    )
    return res.data.data.address
  },

  async listWishlist() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>(API_ENDPOINTS.account.wishlist)
    return res.data.data.items
  },

  async addToWishlist(productId: string) {
    await apiClient.post(`${API_ENDPOINTS.account.wishlist}/${encodeURIComponent(productId)}`)
  },

  async removeFromWishlist(productId: string) {
    await apiClient.delete(`${API_ENDPOINTS.account.wishlist}/${encodeURIComponent(productId)}`)
  },

  async listNotifications() {
    const res = await apiClient.get<ApiResponse<{ notifications: unknown[] }>>(
      API_ENDPOINTS.account.notifications
    )
    return res.data.data.notifications
  },

  async markAllNotificationsRead() {
    await apiClient.post(`${API_ENDPOINTS.account.notifications}/read-all`)
  },

  async listReturns() {
    const res = await apiClient.get<ApiResponse<{ returns: unknown[] }>>('/account/returns')
    return res.data.data.returns
  },

  async listPaymentTransactions() {
    const res = await apiClient.get<ApiResponse<{ transactions: unknown[] }>>(
      '/account/payment-transactions'
    )
    return res.data.data.transactions
  },
}
