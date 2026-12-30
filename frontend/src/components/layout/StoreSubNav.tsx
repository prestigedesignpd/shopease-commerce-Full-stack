import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { categoryService } from '../../services/category.service'
import { Container } from '../common/Container'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Flash Deals', to: '/deals' },
  { label: 'Best Sellers', to: '/products?filter=best-sellers' },
  { label: 'New Arrivals', to: '/products?filter=new' },
  { label: "Today's Deals", to: '/deals' },
  { label: 'Categories', to: '/categories', hasChevron: true },
]

export function StoreSubNav() {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const categories = categoryService.getAll()
  const location = useLocation()

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="hidden border-b border-[#E5E7EB] bg-white lg:block">
      <Container className="flex h-12 items-center gap-6">
        {/* Collapsible All Categories dropdown button */}
        <div ref={dropdownRef} className="relative w-[224px] shrink-0">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="flex h-9 w-full items-center justify-between rounded-lg bg-[#FF6B1A] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#E85A0D]"
          >
            <span className="flex items-center gap-2">
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>All Categories</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {isOpen && (
            <div className="absolute top-11 left-0 z-50 w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-white py-1.5 shadow-lg">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.slug}`}
                  className="flex items-center justify-between px-4 py-2 text-[13px] font-medium text-[#1F242D] transition-colors hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
                >
                  <span>{cat.name}</span>
                  <span className="text-[11px] text-[#9CA3AF]">{cat.productCount}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Horizontal nav links */}
        <nav aria-label="Secondary navigation" className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname + location.search === item.to
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`inline-flex items-center gap-1 text-[13px] font-semibold transition-colors ${
                  isActive ? 'text-[#FF6B1A]' : 'text-[#1F242D] hover:text-[#FF6B1A]'
                }`}
              >
                <span>{item.label}</span>
                {item.hasChevron && <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
              </Link>
            )
          })}
        </nav>
      </Container>
    </div>
  )
}
