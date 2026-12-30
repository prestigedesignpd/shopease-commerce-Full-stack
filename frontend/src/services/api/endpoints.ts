export const API_ENDPOINTS = {
  // Auth
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    me: '/auth/me',
    refresh: '/auth/refresh',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    verifyEmail: '/auth/verify-email',
    resendVerification: '/auth/resend-verification',
  },

  // Catalog (Public)
  products: {
    list: '/products',
    bySlug: (slug: string) => `/products/${encodeURIComponent(slug)}`,
    facets: '/products/facets',
    reviews: (productId: string) => `/products/${encodeURIComponent(productId)}/reviews`,
  },
  categories: {
    list: '/categories',
    bySlug: (slug: string) => `/categories/${encodeURIComponent(slug)}`,
  },
  homepage: '/storefront/homepage',

  // Cart & Checkout
  cart: {
    get: '/cart',
    items: '/cart/items',
    itemById: (itemId: string) => `/cart/items/${encodeURIComponent(itemId)}`,
    promo: '/cart/promo',
  },

  // Orders & Tracking
  orders: {
    list: '/orders',
    create: '/orders',
    byNumber: (orderNumber: string) => `/orders/${encodeURIComponent(orderNumber)}`,
    cancel: (orderNumber: string) => `/orders/${encodeURIComponent(orderNumber)}/cancel`,
    returns: (orderNumber: string) => `/orders/${encodeURIComponent(orderNumber)}/returns`,
    track: (ref: string) => `/shipments/track/${encodeURIComponent(ref)}`,
  },

  // Payments (Paystack server-side flow)
  payments: {
    initialize: '/payments/paystack/initialize',
    verify: (reference: string) => `/payments/paystack/verify/${encodeURIComponent(reference)}`,
  },

  // Customer Account
  account: {
    profile: '/account/profile',
    addresses: '/account/addresses',
    addressById: (id: string) => `/account/addresses/${encodeURIComponent(id)}`,
    wishlist: '/account/wishlist',
    notifications: '/account/notifications',
    reviews: '/account/reviews',
  },

  // Support
  support: {
    contact: '/support/tickets',
    faqs: '/support/faqs',
    shippingEstimate: '/support/shipping-estimate',
  },

  // Admin (Protected RBAC)
  admin: {
    login: '/admin/auth/login',
    logout: '/admin/auth/logout',
    dashboard: '/admin/dashboard',
    products: '/admin/products',
    categories: '/admin/categories',
    brands: '/admin/brands',
    attributes: '/admin/attributes',
    inventory: '/admin/inventory',
    warehouses: '/admin/warehouses',
    orders: '/admin/orders',
    shipments: '/admin/shipments',
    customers: '/admin/customers',
    reviews: '/admin/reviews',
    promotions: '/admin/promotions',
    coupons: '/admin/coupons',
    banners: '/admin/banners',
    reports: '/admin/reports',
    users: '/admin/users',
    settings: '/admin/settings',
  },
} as const
