import { SUPPORTED_CURRENCIES, useCurrencyStore, type CurrencyConfig } from '../stores/currency.store'

export function getActiveCurrency(): CurrencyConfig {
  return useCurrencyStore.getState().getActiveCurrency()
}

export function convertFromNgn(amountInNgn: number, target?: CurrencyConfig): number {
  const currency = target ?? getActiveCurrency()
  return amountInNgn * currency.rateFromNgn
}

export function formatCurrency(amountInNgn: number, overrideCode?: string): string {
  const currency = overrideCode
    ? (SUPPORTED_CURRENCIES.find((c) => c.code === overrideCode) ?? getActiveCurrency())
    : getActiveCurrency()
  const converted = amountInNgn * currency.rateFromNgn
  try {
    return new Intl.NumberFormat(currency.locale, {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: currency.fractionDigits,
      maximumFractionDigits: currency.fractionDigits,
    }).format(converted)
  } catch {
    return `${currency.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: currency.fractionDigits,
      maximumFractionDigits: currency.fractionDigits,
    })}`
  }
}

export function formatNaira(amount: number): string {
  return formatCurrency(amount)
}

export function formatCompactCount(count: number): string {
  if (count >= 1000) {
    const value = count / 1000
    return `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)}k`
  }
  return String(count)
}
