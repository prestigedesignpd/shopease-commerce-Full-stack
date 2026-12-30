import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { OfflineBanner } from '../components/admin/AdminStateViews'
import { CartDrawer } from '../components/cart/CartDrawer'
import { AnnouncementBar } from '../components/layout/AnnouncementBar'
import { CategoryMegaNav } from '../components/layout/CategoryMegaNav'
import { Footer } from '../components/layout/Footer'
import { MobileNavigation } from '../components/layout/MobileNavigation'
import { StoreHeader } from '../components/layout/StoreHeader'
import { useCurrencyStore } from '../stores/currency.store'

export function StoreLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])

  return (
    <div data-currency={currencyCode} className="flex min-h-screen flex-col bg-[#F5F6F8] text-[#1F242D]">
      <OfflineBanner />
      <AnnouncementBar />
      <div className="sticky top-0 z-40 bg-white">
        <StoreHeader onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <CategoryMegaNav />
      </div>
      <MobileNavigation
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <CartDrawer key={`cart-${currencyCode}`} />
      <main key={`store-${currencyCode}`} className="flex-1">
        <Outlet />
      </main>
      <Footer key={`footer-${currencyCode}`} />
    </div>
  )
}
