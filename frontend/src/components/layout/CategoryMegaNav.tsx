import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MEGA_MENU_CATEGORIES } from '../../data/constants/mega-menu'
import { Container } from '../common/Container'

export function CategoryMegaNav() {
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const activeCategory = MEGA_MENU_CATEGORIES.find((c) => c.slug === activeSlug) ?? null

  return (
    <div
      className="relative hidden bg-white lg:block"
      onMouseLeave={() => setActiveSlug(null)}
    >
      <Container className="flex h-11 items-center justify-between gap-2">
        <nav
          aria-label="Category mega navigation"
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto no-scrollbar"
        >
          <Link
            to="/categories"
            onMouseEnter={() => setActiveSlug(MEGA_MENU_CATEGORIES[0].slug)}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 bg-transparent px-3 text-[12.5px] font-bold text-[#1F242D] transition-colors hover:text-[#FF6B1A]"
          >
            <Menu className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Categories</span>
          </Link>

          {MEGA_MENU_CATEGORIES.map((category) => {
            const isHovered = activeSlug === category.slug
            return (
              <Link
                key={category.slug}
                to={`/categories/${category.slug}`}
                onMouseEnter={() => setActiveSlug(category.slug)}
                onFocus={() => setActiveSlug(category.slug)}
                onClick={() => setActiveSlug(null)}
                className={`inline-flex h-11 shrink-0 items-center px-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                  isHovered
                    ? 'bg-[#FFF4EC] text-[#FF6B1A]'
                    : 'text-[#374151] hover:bg-[#FFF4EC] hover:text-[#FF6B1A]'
                }`}
              >
                {category.label}
              </Link>
            )
          })}
        </nav>
      </Container>

      {/* Clean Text-Only Full-Width Mega Menu Dropdown (Konga-style) */}
      {activeCategory && (
        <div
          role="region"
          aria-label={`${activeCategory.label} subcategories`}
          className="absolute top-full right-0 left-0 z-50 border-b border-[#E5E7EB] bg-white shadow-xl"
        >
          <Container className="py-6">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3 lg:grid-cols-5">
              {activeCategory.groups.map((group) => (
                <div key={group.heading}>
                  <h3 className="mb-2.5 text-[13px] font-bold text-[#151B26]">
                    {group.heading}
                  </h3>
                  <ul className="space-y-1.5">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          onClick={() => setActiveSlug(null)}
                          className="block text-[12.5px] text-[#4B5563] transition-colors hover:text-[#FF6B1A]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>
        </div>
      )}
    </div>
  )
}
