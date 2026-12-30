/**
 * All financial values are stored and calculated in integer minor units (kobo for NGN).
 */
export function nairaToKobo(nairaAmount: number): number {
  return Math.round(nairaAmount * 100)
}

export function koboToNaira(koboAmount: number): number {
  return koboAmount / 100
}

export function assertNonNegativeInteger(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${label} must be a non-negative integer in minor units.`)
  }
  return value
}
