export const productCategories = [
  'electronics',
  'fashion',
  'beauty',
  'home-kitchen',
  'phone-accessories',
  'gadgets',
] as const

export type ProductCategory = (typeof productCategories)[number]
