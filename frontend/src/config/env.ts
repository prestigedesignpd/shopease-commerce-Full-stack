export type DataMode = 'mock' | 'api'

const rawApiUrl = import.meta.env.VITE_API_URL?.trim()
const rawDataMode = import.meta.env.VITE_DATA_MODE?.trim().toLowerCase()
const rawPaystackPublicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY?.trim() ?? ''

// Defense-in-depth: never allow a Paystack secret key to be used in browser code
if (rawPaystackPublicKey.startsWith('sk_')) {
  throw new Error(
    'SECURITY ERROR: VITE_PAYSTACK_PUBLIC_KEY must be a public key (pk_*), never a secret key (sk_*).'
  )
}

export const env = {
  apiUrl: rawApiUrl && rawApiUrl.length > 0 ? rawApiUrl.replace(/\/+$/, '') : 'http://localhost:5000/api',
  dataMode: (rawDataMode === 'api' ? 'api' : 'mock') as DataMode,
  isApiMode: rawDataMode === 'api',
  isMockMode: rawDataMode !== 'api',
  paystackPublicKey: rawPaystackPublicKey,
  isPaystackConfigured: rawPaystackPublicKey.startsWith('pk_'),
  isDev: import.meta.env.DEV,
} as const
