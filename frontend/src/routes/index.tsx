import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RequireAdmin, RequireAuth } from '../components/auth/RouteGuards'
import { AccountLayout } from '../layouts/AccountLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { StoreLayout } from '../layouts/StoreLayout'
import {
  AdminForbiddenPage,
  AdminNotFoundPage,
  RouteErrorElement,
  StoreNotFoundPage,
} from '../components/admin/AdminStateViews'
import { AccountOverviewPage } from '../pages/account/AccountOverviewPage'
import { AddressesPage } from '../pages/account/AddressesPage'
import { AddressFormPage } from '../pages/account/AddressFormPage'
import { MyOrdersPage } from '../pages/account/MyOrdersPage'
import { PaymentMethodsPage } from '../pages/account/PaymentMethodsPage'
import { MyReviewsPage } from '../pages/account/MyReviewsPage'
import { NotificationsPage } from '../pages/account/NotificationsPage'
import { OrderDetailsPage } from '../pages/account/OrderDetailsPage'
import { ProfilePage } from '../pages/account/ProfilePage'
import { TrackOrderPage } from '../pages/account/TrackOrderPage'
import { WishlistPage } from '../pages/account/WishlistPage'
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../pages/auth/AuthPages'
import { CartPage } from '../pages/storefront/CartPage'
import { CatalogPage } from '../pages/storefront/CatalogPage'
import { CheckoutPage } from '../pages/storefront/CheckoutPage'
import { HomePage } from '../pages/storefront/HomePage'
const AboutPage = lazy(() =>
  import('../pages/storefront/AboutPage').then((m) => ({ default: m.AboutPage }))
)
const HelpCenterPage = lazy(() =>
  import('../pages/storefront/HelpCenterPage').then((m) => ({ default: m.HelpCenterPage }))
)
const ContactUsPage = lazy(() =>
  import('../pages/storefront/ContactUsPage').then((m) => ({ default: m.ContactUsPage }))
)
const FaqsPage = lazy(() =>
  import('../pages/storefront/FaqsPage').then((m) => ({ default: m.FaqsPage }))
)
const ShippingDeliveryPage = lazy(() =>
  import('../pages/storefront/ShippingDeliveryPage').then((m) => ({ default: m.ShippingDeliveryPage }))
)
const ReturnPolicyPage = lazy(() =>
  import('../pages/storefront/ReturnPolicyPage').then((m) => ({ default: m.ReturnPolicyPage }))
)
import { PrivacyPolicyPage, TermsPage } from '../pages/storefront/LegalPages'
import {
  PaymentFailedPage,
  PaymentProcessingPage,
  PaymentSuccessPage,
} from '../pages/storefront/PaymentStatusPages'
import { ProductDetailPage } from '../pages/storefront/ProductDetailPage'

const AdminLoginPage = lazy(() =>
  import('../pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
)
const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
)
const AdminProductsPage = lazy(() =>
  import('../pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
)
const AdminAddProductPage = lazy(() =>
  import('../pages/admin/AdminAddProductPage').then((m) => ({ default: m.AdminAddProductPage }))
)
const AdminCategoriesPage = lazy(() =>
  import('../pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
)
const AdminBrandsPage = lazy(() =>
  import('../pages/admin/AdminBrandsPage').then((m) => ({ default: m.AdminBrandsPage }))
)
const AdminAttributesPage = lazy(() =>
  import('../pages/admin/AdminAttributesPage').then((m) => ({ default: m.AdminAttributesPage }))
)
const AdminInventoryPage = lazy(() =>
  import('../pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage }))
)
const AdminWarehousesPage = lazy(() =>
  import('../pages/admin/AdminWarehousesPage').then((m) => ({ default: m.AdminWarehousesPage }))
)
const AdminOrdersPage = lazy(() =>
  import('../pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
)
const AdminShipmentsPage = lazy(() =>
  import('../pages/admin/AdminShipmentsPage').then((m) => ({ default: m.AdminShipmentsPage }))
)
const AdminCustomersPage = lazy(() =>
  import('../pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
)
const AdminReviewsPage = lazy(() =>
  import('../pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
)
const AdminPromotionsPage = lazy(() =>
  import('../pages/admin/AdminPromotionsPage').then((m) => ({ default: m.AdminPromotionsPage }))
)
const AdminCouponsPage = lazy(() =>
  import('../pages/admin/AdminCouponsPage').then((m) => ({ default: m.AdminCouponsPage }))
)
const AdminBannersPage = lazy(() =>
  import('../pages/admin/AdminBannersPage').then((m) => ({ default: m.AdminBannersPage }))
)
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
)
const AdminReportsPage = lazy(() =>
  import('../pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
)
const AdminSalesReportsPage = lazy(() =>
  import('../pages/admin/AdminSalesReportsPage').then((m) => ({ default: m.AdminSalesReportsPage }))
)
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
)

function AdminPageFallback() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 animate-pulse bg-slate-200" />
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 animate-pulse border border-slate-200 bg-white" />
        ))}
      </div>
      <div className="h-72 animate-pulse border border-slate-200 bg-white" />
    </div>
  )
}

function withLazy(node: ReactNode) {
  return <Suspense fallback={<AdminPageFallback />}>{node}</Suspense>
}

export const router = createBrowserRouter([
  { path: '/admin/login', element: withLazy(<AdminLoginPage />), errorElement: <RouteErrorElement /> },
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    errorElement: <RouteErrorElement />,
    children: [
      { index: true, element: withLazy(<AdminDashboardPage />) },
      { path: 'products', element: withLazy(<AdminProductsPage />) },
      { path: 'products/new', element: withLazy(<AdminAddProductPage />) },
      { path: 'products/:id/edit', element: withLazy(<AdminAddProductPage />) },
      { path: 'categories', element: withLazy(<AdminCategoriesPage />) },
      { path: 'brands', element: withLazy(<AdminBrandsPage />) },
      { path: 'attributes', element: withLazy(<AdminAttributesPage />) },
      { path: 'inventory', element: withLazy(<AdminInventoryPage />) },
      { path: 'warehouses', element: withLazy(<AdminWarehousesPage />) },
      { path: 'orders', element: withLazy(<AdminOrdersPage />) },
      { path: 'shipments', element: withLazy(<AdminShipmentsPage />) },
      { path: 'customers', element: withLazy(<AdminCustomersPage />) },
      { path: 'reviews', element: withLazy(<AdminReviewsPage />) },
      { path: 'promotions', element: withLazy(<AdminPromotionsPage />) },
      { path: 'coupons', element: withLazy(<AdminCouponsPage />) },
      { path: 'banners', element: withLazy(<AdminBannersPage />) },
      { path: 'settings', element: withLazy(<AdminSettingsPage />) },
      { path: 'reports', element: withLazy(<AdminReportsPage />) },
      { path: 'reports/sales', element: withLazy(<AdminSalesReportsPage />) },
      { path: 'users', element: withLazy(<AdminUsersPage />) },
      { path: 'forbidden', element: <AdminForbiddenPage /> },
      { path: '*', element: <AdminNotFoundPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorElement />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/verify-email', element: <VerifyEmailPage /> },
    ],
  },
  {
    path: '/',
    element: <StoreLayout />,
    errorElement: <RouteErrorElement />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <CatalogPage /> },
      { path: 'products/:slug', element: <ProductDetailPage /> },
      { path: 'categories', element: <CatalogPage /> },
      { path: 'categories/:slug', element: <CatalogPage /> },
      { path: 'deals', element: <Navigate to="/products?filter=flash" replace /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'payment/processing', element: <PaymentProcessingPage /> },
      { path: 'payment/success', element: <PaymentSuccessPage /> },
      { path: 'payment/failed', element: <PaymentFailedPage /> },
      { path: 'about', element: withLazy(<AboutPage />) },
      { path: 'help', element: withLazy(<HelpCenterPage />) },
      { path: 'contact', element: withLazy(<ContactUsPage />) },
      { path: 'faqs', element: withLazy(<FaqsPage />) },
      { path: 'shipping', element: withLazy(<ShippingDeliveryPage />) },
      { path: 'returns', element: withLazy(<ReturnPolicyPage />) },
      { path: 'terms', element: <TermsPage /> },
      { path: 'privacy', element: <PrivacyPolicyPage /> },
      { path: 'wishlist', element: <Navigate to="/account/wishlist" replace /> },
      { path: 'track-order', element: <TrackOrderPage /> },
      {
        path: 'account',
        element: (
          <RequireAuth>
            <AccountLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <AccountOverviewPage /> },
          { path: 'orders', element: <MyOrdersPage /> },
          { path: 'orders/:orderNumber', element: <OrderDetailsPage /> },
          { path: 'orders/:orderNumber/track', element: <TrackOrderPage /> },
          { path: 'addresses', element: <AddressesPage /> },
          { path: 'addresses/new', element: <AddressFormPage /> },
          { path: 'addresses/:id/edit', element: <AddressFormPage /> },
          { path: 'payments', element: <PaymentMethodsPage /> },
          { path: 'wishlist', element: <WishlistPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'reviews', element: <MyReviewsPage /> },
        ],
      },
      { path: '*', element: <StoreNotFoundPage /> },
    ],
  },
])
