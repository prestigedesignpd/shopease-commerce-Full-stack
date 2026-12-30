export interface ApiMeta {
  page?: number
  pageSize?: number
  total?: number
  totalPages?: number
}

export interface ApiResponse<T> {
  success: true
  data: T
  message?: string
  meta?: ApiMeta
}

export interface ApiErrorEnvelope {
  success: false
  message: string
  code?: string
  details?: Record<string, string[]>
}

export interface NormalizedApiError {
  status: number
  message: string
  code?: string
  details?: Record<string, string[]>
}
