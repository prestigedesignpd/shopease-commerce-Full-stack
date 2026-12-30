import type { ApiResponse } from '../../types/api'
import { apiClient } from './client'
import { API_ENDPOINTS } from './endpoints'

export const ordersApi = {
  async createOrder(payload: {
    items: Array<{ productId: string; variantId?: string | null; selectedColor?: string; quantity: number }>
    shippingAddress: { fullName: string; phone: string; street: string; city: string; state: string }
    couponCode?: string | null
    notes?: string | null
  }) {
    const res = await apiClient.post<ApiResponse<{ order: unknown; items: unknown[] }>>(
      API_ENDPOINTS.orders.create,
      payload
    )
    return res.data.data
  },

  async listOrders() {
    const res = await apiClient.get<ApiResponse<{ orders: unknown[] }>>(API_ENDPOINTS.orders.list)
    return res.data.data.orders
  },

  async getOrderByNumber(orderNumber: string) {
    const res = await apiClient.get<ApiResponse<{ order: unknown }>>(
      API_ENDPOINTS.orders.byNumber(orderNumber)
    )
    return res.data.data.order
  },

  async cancelOrder(orderNumber: string) {
    const res = await apiClient.post<ApiResponse<{ order: unknown }>>(
      API_ENDPOINTS.orders.cancel(orderNumber)
    )
    return res.data.data.order
  },

  async submitReturn(orderNumber: string, payload: { orderItemId?: string | null; reason: string; notes?: string | null }) {
    const res = await apiClient.post<ApiResponse<{ returnRequest: unknown }>>(
      API_ENDPOINTS.orders.returns(orderNumber),
      payload
    )
    return res.data.data.returnRequest
  },

  async trackShipment(ref: string) {
    const res = await apiClient.get<ApiResponse<{ tracking: unknown }>>(
      API_ENDPOINTS.orders.track(ref)
    )
    return res.data.data.tracking
  },

  async initializePaystack(payload: { orderNumber: string; callbackUrl?: string }) {
    const res = await apiClient.post<
      ApiResponse<{ authorizationUrl: string; accessCode: string; reference: string }>
    >(API_ENDPOINTS.payments.initialize, payload)
    return res.data.data
  },

  async verifyPaystack(reference: string) {
    const res = await apiClient.get<ApiResponse<unknown>>(API_ENDPOINTS.payments.verify(reference))
    return res.data.data
  },
}
