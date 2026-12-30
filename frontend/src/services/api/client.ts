import axios, { AxiosError, type AxiosInstance } from 'axios'
import { env } from '../../config/env'
import type { ApiErrorEnvelope, NormalizedApiError } from '../../types/api'

type UnauthorizedHandler = (requestUrl?: string) => void
let onUnauthorized: UnauthorizedHandler | null = null

/**
 * Registers a callback invoked when the backend responds with HTTP 401.
 * Wire this to clear auth stores and redirect to sign-in.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError<ApiErrorEnvelope>(error)) {
    const axiosErr = error as AxiosError<ApiErrorEnvelope>
    const status = axiosErr.response?.status ?? 0
    const payload = axiosErr.response?.data
    return {
      status,
      message:
        payload?.message ||
        (status === 0
          ? 'Unable to reach the server. Please check your internet connection.'
          : axiosErr.message || 'An unexpected request error occurred.'),
      code: payload?.code,
      details: payload?.details,
    }
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message }
  }
  return { status: 0, message: 'An unexpected error occurred.' }
}

/**
 * Pre-configured HTTP client for the ShopEase REST API.
 * Uses HTTP-only credentialed cookies (`withCredentials: true`) — never stores
 * sensitive tokens in localStorage.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const normalized = normalizeApiError(error)
    const reqUrl = axios.isAxiosError(error) ? error.config?.url : undefined
    const isAuthAttempt = Boolean(reqUrl && /\/(login|register|forgot-password|reset-password)\b/.test(reqUrl))
    if (normalized.status === 401 && !isAuthAttempt && onUnauthorized) {
      onUnauthorized(reqUrl)
    }
    return Promise.reject(normalized)
  }
)
