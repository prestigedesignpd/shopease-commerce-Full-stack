import type { AdminRole } from '../../stores/auth.store'
import type { ApiResponse } from '../../types/api'
import { apiClient } from './client'
import { API_ENDPOINTS } from './endpoints'

export interface ApiCustomerUser {
  id: string
  fullName: string
  email: string
  phone: string | null
  avatarUrl: string | null
  emailVerified: boolean
  phoneVerified: boolean
  createdAt: string
}

export interface ApiAdminUser {
  id: string
  fullName: string
  email: string
  role: AdminRole
  lastLoginAt: string | null
  createdAt: string
}

export const authApi = {
  async register(payload: { fullName: string; email: string; password: string; phone?: string }) {
    const res = await apiClient.post<ApiResponse<{ user: ApiCustomerUser }>>(
      API_ENDPOINTS.auth.register,
      payload
    )
    return res.data.data.user
  },

  async login(payload: { email: string; password: string }) {
    const res = await apiClient.post<ApiResponse<{ user: ApiCustomerUser }>>(
      API_ENDPOINTS.auth.login,
      payload
    )
    return res.data.data.user
  },

  async logout() {
    await apiClient.post(API_ENDPOINTS.auth.logout)
  },

  async me() {
    const res = await apiClient.get<ApiResponse<{ user: ApiCustomerUser }>>(API_ENDPOINTS.auth.me)
    return res.data.data.user
  },

  async adminLogin(payload: { email: string; password: string }) {
    const res = await apiClient.post<ApiResponse<{ admin: ApiAdminUser }>>(
      API_ENDPOINTS.admin.login,
      payload
    )
    return res.data.data.admin
  },

  async adminLogout() {
    await apiClient.post(API_ENDPOINTS.admin.logout)
  },

  async adminMe() {
    const res = await apiClient.get<ApiResponse<{ admin: ApiAdminUser }>>('/admin/auth/me')
    return res.data.data.admin
  },

  async forgotPassword(email: string) {
    const res = await apiClient.post<ApiResponse<{ requested: boolean }>>(
      API_ENDPOINTS.auth.forgotPassword,
      { email }
    )
    return res.data.data
  },

  async resetPassword(payload: { token: string; newPassword: string }) {
    const res = await apiClient.post<ApiResponse<{ reset: boolean }>>(
      API_ENDPOINTS.auth.resetPassword,
      payload
    )
    return res.data.data
  },

  async verifyEmail(token: string) {
    const res = await apiClient.post<ApiResponse<{ verified: boolean }>>(
      API_ENDPOINTS.auth.verifyEmail,
      { token }
    )
    return res.data.data
  },

  async resendVerification() {
    const res = await apiClient.post<ApiResponse<{ sent?: boolean; alreadyVerified?: boolean }>>(
      '/auth/resend-verification'
    )
    return res.data.data
  },
}
