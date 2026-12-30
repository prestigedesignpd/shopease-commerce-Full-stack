export interface NavigationItem {
  label: string
  href: string
}

export const storeNavigation: readonly NavigationItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'Categories', href: '/categories' },
]

export const accountNavigation: readonly NavigationItem[] = [
  { label: 'Overview', href: '/account' },
  { label: 'Orders', href: '/account/orders' },
  { label: 'Profile', href: '/account/profile' },
]
