import type { ApiResponse } from '../../types/api'
import { apiClient } from './client'
import { API_ENDPOINTS } from './endpoints'

export const supportApi = {
  async listFaqs() {
    const res = await apiClient.get<ApiResponse<{ faqs: unknown[] }>>(API_ENDPOINTS.support.faqs)
    return res.data.data.faqs
  },

  async createTicket(payload: {
    name: string
    email: string
    phone?: string | null
    orderNumber?: string | null
    topic: string
    message: string
  }) {
    const res = await apiClient.post<
      ApiResponse<{ ticket: { id: string; ticket_ref: string; status: string; created_at: string } }>
    >(API_ENDPOINTS.support.contact, payload)
    return res.data.data.ticket
  },

  async estimateShipping(payload: { zone: string; mode: 'local' | 'air'; weightKg: number }) {
    const res = await apiClient.post<
      ApiResponse<{
        estimate: {
          zone: string
          mode: string
          weightKg: number
          estimatedFeeKobo: number
          currency: string
          eta: string
        }
      }>
    >(API_ENDPOINTS.support.shippingEstimate, payload)
    return res.data.data.estimate
  },
}
