import type { ApiResponse } from '../../types/api'
import { apiClient } from './client'
import { API_ENDPOINTS } from './endpoints'

export interface UploadedImageResponse {
  url: string
  publicId: string
  width: number
  height: number
  format: string
}

export const catalogApi = {
  async listProducts(params?: Record<string, string | number | boolean | undefined>) {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>(
      API_ENDPOINTS.products.list,
      { params }
    )
    return res.data
  },

  async getProductBySlug(slug: string) {
    const res = await apiClient.get<ApiResponse<{ product: unknown }>>(
      API_ENDPOINTS.products.bySlug(slug)
    )
    return res.data.data.product
  },

  async getFacets() {
    const res = await apiClient.get<ApiResponse<unknown>>(API_ENDPOINTS.products.facets)
    return res.data.data
  },

  async getHomepage() {
    const res = await apiClient.get<ApiResponse<unknown>>(API_ENDPOINTS.homepage)
    return res.data.data
  },

  async trackBannerClick(bannerId: string) {
    await apiClient.post(`/storefront/banners/${encodeURIComponent(bannerId)}/click`)
  },

  async uploadAdminImage(file: File, folder = 'shopease/products') {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('folder', folder)
    const res = await apiClient.post<ApiResponse<UploadedImageResponse>>(
      '/admin/uploads/image',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return res.data.data
  },

  async getAdminDashboard(period: string) {
    const res = await apiClient.get<ApiResponse<unknown>>(API_ENDPOINTS.admin.dashboard, {
      params: { period },
    })
    return res.data.data
  },

  async getAdminSidebarCounts() {
    const res = await apiClient.get<
      ApiResponse<{
        pendingOrders: number
        inTransitShipments: number
        flaggedReviews: number
        pendingReturns: number
        openTickets: number
        lowStockAlerts: number
      }>
    >('/admin/sidebar-counts')
    return res.data.data
  },
}
