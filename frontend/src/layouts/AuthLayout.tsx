import { Link, Outlet } from 'react-router-dom'
import { BrandLogo } from '../components/common/BrandLogo'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6F8] px-4 py-10">
      <div className="w-full max-w-[430px] rounded-2xl border border-[#EAECF0] bg-white px-6 py-8 shadow-[0_8px_30px_rgba(16,24,40,0.06)] sm:px-8">
        {/* Centered Brand Logo */}
        <Link
          to="/"
          aria-label="ShopEase Home"
          className="mb-5 flex justify-center"
        >
          <BrandLogo variant="light" size="lg" />
        </Link>

        <Outlet />
      </div>

      <p className="mt-6 text-center text-[11px] text-[#9CA3AF]">
        © {new Date().getFullYear()} ShopEase · Secure UI Preview
      </p>
    </div>
  )
}
