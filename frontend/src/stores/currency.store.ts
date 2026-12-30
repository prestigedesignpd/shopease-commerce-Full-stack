import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CurrencyConfig {
  code: string
  countryCode: string
  name: string
  symbol: string
  locale: string
  rateFromNgn: number // Preview reference rate: 1 NGN -> X units of target currency
  fractionDigits: number
  region: string
}

export const SUPPORTED_CURRENCIES: readonly CurrencyConfig[] = [
  { code: 'NGN', countryCode: 'ng', name: 'Nigerian Naira', symbol: '₦', locale: 'en-NG', rateFromNgn: 1, fractionDigits: 0, region: 'Nigeria' },
  { code: 'USD', countryCode: 'us', name: 'US Dollar', symbol: '$', locale: 'en-US', rateFromNgn: 0.00063, fractionDigits: 2, region: 'United States' },
  { code: 'GBP', countryCode: 'gb', name: 'British Pound', symbol: '£', locale: 'en-GB', rateFromNgn: 0.0005, fractionDigits: 2, region: 'United Kingdom' },
  { code: 'EUR', countryCode: 'eu', name: 'Euro', symbol: '€', locale: 'de-DE', rateFromNgn: 0.00058, fractionDigits: 2, region: 'Eurozone' },
  { code: 'CNY', countryCode: 'cn', name: 'Chinese Yuan', symbol: '¥', locale: 'zh-CN', rateFromNgn: 0.0046, fractionDigits: 2, region: 'China' },
  { code: 'GHS', countryCode: 'gh', name: 'Ghanaian Cedi', symbol: '₵', locale: 'en-GH', rateFromNgn: 0.0097, fractionDigits: 2, region: 'Ghana' },
  { code: 'KES', countryCode: 'ke', name: 'Kenyan Shilling', symbol: 'KSh', locale: 'en-KE', rateFromNgn: 0.081, fractionDigits: 0, region: 'Kenya' },
  { code: 'ZAR', countryCode: 'za', name: 'South African Rand', symbol: 'R', locale: 'en-ZA', rateFromNgn: 0.0114, fractionDigits: 2, region: 'South Africa' },
  { code: 'CAD', countryCode: 'ca', name: 'Canadian Dollar', symbol: 'CA$', locale: 'en-CA', rateFromNgn: 0.00088, fractionDigits: 2, region: 'Canada' },
  { code: 'AUD', countryCode: 'au', name: 'Australian Dollar', symbol: 'A$', locale: 'en-AU', rateFromNgn: 0.00097, fractionDigits: 2, region: 'Australia' },
  { code: 'AED', countryCode: 'ae', name: 'UAE Dirham', symbol: 'AED', locale: 'en-AE', rateFromNgn: 0.0023, fractionDigits: 2, region: 'UAE' },
  { code: 'SAR', countryCode: 'sa', name: 'Saudi Riyal', symbol: 'SAR', locale: 'en-SA', rateFromNgn: 0.00236, fractionDigits: 2, region: 'Saudi Arabia' },
  { code: 'INR', countryCode: 'in', name: 'Indian Rupee', symbol: '₹', locale: 'en-IN', rateFromNgn: 0.053, fractionDigits: 0, region: 'India' },
  { code: 'JPY', countryCode: 'jp', name: 'Japanese Yen', symbol: '¥', locale: 'ja-JP', rateFromNgn: 0.097, fractionDigits: 0, region: 'Japan' },
  { code: 'EGP', countryCode: 'eg', name: 'Egyptian Pound', symbol: 'E£', locale: 'en-EG', rateFromNgn: 0.031, fractionDigits: 2, region: 'Egypt' },
  { code: 'MAD', countryCode: 'ma', name: 'Moroccan Dirham', symbol: 'MAD', locale: 'fr-MA', rateFromNgn: 0.0063, fractionDigits: 2, region: 'Morocco' },
  { code: 'XOF', countryCode: 'sn', name: 'West African CFA Franc', symbol: 'CFA', locale: 'fr-SN', rateFromNgn: 0.38, fractionDigits: 0, region: 'West Africa' },
  { code: 'CHF', countryCode: 'ch', name: 'Swiss Franc', symbol: 'CHF', locale: 'de-CH', rateFromNgn: 0.00056, fractionDigits: 2, region: 'Switzerland' },
  { code: 'SGD', countryCode: 'sg', name: 'Singapore Dollar', symbol: 'S$', locale: 'en-SG', rateFromNgn: 0.00084, fractionDigits: 2, region: 'Singapore' },
  { code: 'BRL', countryCode: 'br', name: 'Brazilian Real', symbol: 'R$', locale: 'pt-BR', rateFromNgn: 0.0036, fractionDigits: 2, region: 'Brazil' },
]

interface CurrencyState {
  currencyCode: string
  setCurrencyCode: (code: string) => void
  getActiveCurrency: () => CurrencyConfig
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currencyCode: 'NGN',
      setCurrencyCode: (code: string) => {
        const exists = SUPPORTED_CURRENCIES.some((c) => c.code === code)
        if (exists) {
          set({ currencyCode: code })
        }
      },
      getActiveCurrency: () => {
        const code = get().currencyCode
        return SUPPORTED_CURRENCIES.find((c) => c.code === code) ?? SUPPORTED_CURRENCIES[0]
      },
    }),
    {
      name: 'shopease-currency-store',
    }
  )
)
