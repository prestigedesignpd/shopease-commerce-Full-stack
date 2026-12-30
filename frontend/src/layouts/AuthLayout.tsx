import { Link, Outlet } from 'react-router-dom'
import { BrandLogo } from '../components/common/BrandLogo'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-6 sm:bg-[#F5F6F8] sm:px-6 sm:py-10">
      <div className="w-full max-w-[385px] rounded-xl bg-white px-1 py-2 sm:border sm:border-[#EAECF0] sm:px-7 sm:py-7 sm:shadow-[0_6px_24px_rgba(16,24,40,0.06)]">
        {/* Centered Brand Logo */}
        <Link
          to="/"
          aria-label="ShopEase Home"
          className="mb-4 flex justify-center sm:mb-5"
        >
          <BrandLogo variant="light" size="md" />
        </Link>

        <Outlet />
      </div>

      <p className="mt-5 text-center text-[11px] text-[#9CA3AF]">
        © {new Date().getFullYear()} ShopEase · All rights reserved
      </p>
    </div>
  )
}
