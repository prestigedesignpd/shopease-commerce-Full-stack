import type { ApiResponse } from '../../types/api'
import { apiClient } from './client'
import { API_ENDPOINTS } from './endpoints'

export const adminApi = {
  async getDashboard(period = '30d') {
    const res = await apiClient.get<ApiResponse<unknown>>(API_ENDPOINTS.admin.dashboard, {
      params: { period },
    })
    return res.data.data
  },

  async getSalesReport() {
    const res = await apiClient.get<ApiResponse<unknown>>(`${API_ENDPOINTS.admin.reports}/sales`)
    return res.data.data
  },

  async listProducts() {
    const res = await apiClient.get<ApiResponse<{ products: unknown[] }>>(API_ENDPOINTS.admin.products)
    return res.data.data.products
  },

  async getProduct(id: string) {
    const res = await apiClient.get<ApiResponse<{ product: unknown }>>(
      `${API_ENDPOINTS.admin.products}/${encodeURIComponent(id)}`
    )
    return res.data.data.product
  },

  async createProduct(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ product: unknown }>>(API_ENDPOINTS.admin.products, payload)
    return res.data.data.product
  },

  async updateProduct(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ product: unknown }>>(
      `${API_ENDPOINTS.admin.products}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.product
  },

  async deleteProduct(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.products}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listCategories() {
    const res = await apiClient.get<ApiResponse<{ categories: unknown[] }>>(
      API_ENDPOINTS.admin.categories
    )
    return res.data.data.categories
  },

  async createCategory(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ category: unknown }>>(
      API_ENDPOINTS.admin.categories,
      payload
    )
    return res.data.data.category
  },

  async updateCategory(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ category: unknown }>>(
      `${API_ENDPOINTS.admin.categories}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.category
  },

  async deleteCategory(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.categories}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listBrands() {
    const res = await apiClient.get<ApiResponse<{ brands: unknown[] }>>(API_ENDPOINTS.admin.brands)
    return res.data.data.brands
  },

  async createBrand(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ brand: unknown }>>(
      API_ENDPOINTS.admin.brands,
      payload
    )
    return res.data.data.brand
  },

  async updateBrand(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ brand: unknown }>>(
      `${API_ENDPOINTS.admin.brands}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.brand
  },

  async deleteBrand(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.brands}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listOrders() {
    const res = await apiClient.get<ApiResponse<{ orders: unknown[] }>>(API_ENDPOINTS.admin.orders)
    return res.data.data.orders
  },

  async updateOrderStatus(id: string, status: string, note?: string) {
    const res = await apiClient.patch<ApiResponse<{ order: unknown }>>(
      `${API_ENDPOINTS.admin.orders}/${encodeURIComponent(id)}/status`,
      { status, note }
    )
    return res.data.data.order
  },

  async sendOrderInvoice(id: string) {
    const res = await apiClient.post<
      ApiResponse<{ sent: boolean; recipient: string; orderNumber: string }>
    >(`${API_ENDPOINTS.admin.orders}/${encodeURIComponent(id)}/send-invoice`)
    return res.data.data
  },

  async listShipments() {
    const res = await apiClient.get<ApiResponse<{ shipments: unknown[] }>>(API_ENDPOINTS.admin.shipments)
    return res.data.data.shipments
  },

  async createShipment(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ shipment: unknown }>>(API_ENDPOINTS.admin.shipments, payload)
    return res.data.data.shipment
  },

  async updateShipmentStatus(id: string, payload: { status: string; note?: string; location?: string }) {
    const res = await apiClient.patch<ApiResponse<{ shipment: unknown }>>(
      `${API_ENDPOINTS.admin.shipments}/${encodeURIComponent(id)}/status`,
      payload
    )
    return res.data.data.shipment
  },

  async listWarehouses() {
    const res = await apiClient.get<ApiResponse<{ warehouses: unknown[] }>>(
      API_ENDPOINTS.admin.warehouses
    )
    return res.data.data.warehouses
  },

  async createWarehouse(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ warehouse: unknown }>>(
      API_ENDPOINTS.admin.warehouses,
      payload
    )
    return res.data.data.warehouse
  },

  async updateWarehouse(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ warehouse: unknown }>>(
      `${API_ENDPOINTS.admin.warehouses}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.warehouse
  },

  async deleteWarehouse(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.warehouses}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listInventory() {
    const res = await apiClient.get<ApiResponse<{ inventory: unknown[] }>>(
      API_ENDPOINTS.admin.inventory
    )
    return res.data.data.inventory
  },

  async adjustInventory(payload: {
    inventoryId: string
    type: 'stock_in' | 'adjustment' | 'return_restock'
    delta: number
    reason: string
  }) {
    const res = await apiClient.post<ApiResponse<{ inventory: unknown }>>(
      `${API_ENDPOINTS.admin.inventory}/adjustments`,
      payload
    )
    return res.data.data.inventory
  },

  async listCustomers() {
    const res = await apiClient.get<ApiResponse<{ customers: unknown[] }>>(API_ENDPOINTS.admin.customers)
    return res.data.data.customers
  },

  async updateCustomerStatus(id: string, isActive: boolean) {
    const res = await apiClient.patch<ApiResponse<{ customer: unknown }>>(
      `${API_ENDPOINTS.admin.customers}/${encodeURIComponent(id)}/status`,
      { isActive }
    )
    return res.data.data.customer
  },

  async listReviews() {
    const res = await apiClient.get<ApiResponse<{ reviews: unknown[] }>>(API_ENDPOINTS.admin.reviews)
    return res.data.data.reviews
  },

  async moderateReview(id: string, payload: { status: string; isFeatured?: boolean; adminReply?: string | null }) {
    const res = await apiClient.patch<ApiResponse<{ review: unknown }>>(
      `${API_ENDPOINTS.admin.reviews}/${encodeURIComponent(id)}/status`,
      payload
    )
    return res.data.data.review
  },

  async deleteReview(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.reviews}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listCoupons() {
    const res = await apiClient.get<ApiResponse<{ coupons: unknown[] }>>(API_ENDPOINTS.admin.coupons)
    return res.data.data.coupons
  },

  async createCoupon(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ coupon: unknown }>>(
      API_ENDPOINTS.admin.coupons,
      payload
    )
    return res.data.data.coupon
  },

  async updateCoupon(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ coupon: unknown }>>(
      `${API_ENDPOINTS.admin.coupons}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.coupon
  },

  async deleteCoupon(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.coupons}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listPromotions() {
    const res = await apiClient.get<ApiResponse<{ promotions: unknown[] }>>(API_ENDPOINTS.admin.promotions)
    return res.data.data.promotions
  },

  async createPromotion(payload: Record<string, unknown>) {
    const res = await apiClient.post<ApiResponse<{ promotion: unknown }>>(
      API_ENDPOINTS.admin.promotions,
      payload
    )
    return res.data.data.promotion
  },

  async updatePromotion(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ promotion: unknown }>>(
      `${API_ENDPOINTS.admin.promotions}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.promotion
  },

  async deletePromotion(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.promotions}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listBanners() {
    const res = await apiClient.get<ApiResponse<{ banners: unknown[] }>>(API_ENDPOINTS.admin.banners)
    return res.data.data.banners
  },

  async createBanner(payload: {
    title: string
    subtitle?: string | null
    position?: string
    imageUrl: string
    cloudinaryPublicId?: string | null
    linkUrl?: string | null
    ctaLabel?: string | null
    status?: 'active' | 'scheduled' | 'inactive'
    sortOrder?: number
  }) {
    const res = await apiClient.post<ApiResponse<{ banner: unknown }>>(
      API_ENDPOINTS.admin.banners,
      payload
    )
    return res.data.data.banner
  },

  async updateBanner(
    id: string,
    payload: Partial<{
      title: string
      subtitle: string | null
      position: string
      imageUrl: string
      cloudinaryPublicId: string | null
      linkUrl: string | null
      ctaLabel: string | null
      status: 'active' | 'scheduled' | 'inactive'
      sortOrder: number
    }>
  ) {
    const res = await apiClient.patch<ApiResponse<{ banner: unknown }>>(
      `${API_ENDPOINTS.admin.banners}/${encodeURIComponent(id)}`,
      payload
    )
    return res.data.data.banner
  },

  async deleteBanner(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.banners}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listAdminUsers() {
    const res = await apiClient.get<ApiResponse<{ users: unknown[] }>>(API_ENDPOINTS.admin.users)
    return res.data.data.users
  },

  async createAdminUser(payload: {
    fullName: string
    email: string
    password: string
    role: string
  }) {
    const res = await apiClient.post<ApiResponse<{ user: unknown }>>(
      API_ENDPOINTS.admin.users,
      payload
    )
    return res.data.data.user
  },

  async updateAdminUserRole(id: string, payload: { role: string; isActive?: boolean }) {
    const res = await apiClient.patch<ApiResponse<{ user: unknown }>>(
      `${API_ENDPOINTS.admin.users}/${encodeURIComponent(id)}/role`,
      payload
    )
    return res.data.data.user
  },

  async updateAdminUserPassword(id: string, newPassword: string) {
    const res = await apiClient.patch<ApiResponse<{ user: unknown }>>(
      `${API_ENDPOINTS.admin.users}/${encodeURIComponent(id)}/password`,
      { newPassword }
    )
    return res.data.data.user
  },

  async deleteAdminUser(id: string) {
    const res = await apiClient.delete<ApiResponse<{ deletedId: string }>>(
      `${API_ENDPOINTS.admin.users}/${encodeURIComponent(id)}`
    )
    return res.data.data
  },

  async listSettings() {
    const res = await apiClient.get<ApiResponse<{ settings: unknown[] }>>(API_ENDPOINTS.admin.settings)
    return res.data.data.settings
  },

  async upsertSetting(key: string, value: Record<string, unknown>) {
    const res = await apiClient.patch<ApiResponse<{ setting: unknown }>>(API_ENDPOINTS.admin.settings, {
      key,
      value,
    })
    return res.data.data.setting
  },
}
