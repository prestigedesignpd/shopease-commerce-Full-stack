import { useState } from 'react'
import {
  ChevronRight,
  Dumbbell,
  Gamepad2,
  HeartPulse,
  Home,
  LayoutGrid,
  Menu,
  Shirt,
  Smartphone,
  Sparkles,
  Tv,
  Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { MEGA_MENU_CATEGORIES } from '../../data/constants/mega-menu'
import type { MockCategory } from '../../data/mock/categories.mock'
import { categoryService } from '../../services/category.service'

const iconMap: Record<MockCategory['iconName'], typeof Smartphone> = {
  smartphone: Smartphone,
  tv: Tv,
  shirt: Shirt,
  home: Home,
  sparkles: Sparkles,
  dumbbell: Dumbbell,
  gamepad: Gamepad2,
  'heart-pulse': HeartPulse,
  wrench: Wrench,
}

export function CategoryMenu() {
  const categories = categoryService.getAll()
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null)
  const activeMega = hoveredSlug
    ? MEGA_MENU_CATEGORIES.find((m) => m.slug === hoveredSlug) ?? null
    : null

  return (
    <aside
      aria-label="Product categories"
      className="relative hidden w-[240px] shrink-0 flex-col lg:flex"
      onMouseLeave={() => setHoveredSlug(null)}
    >
      {/* Clean All Categories header (no background, sharp edges) */}
      <Link
        to="/categories"
        onMouseEnter={() => setHoveredSlug(null)}
        className="flex h-11 items-center justify-between border border-b-0 border-[#E5E7EB] bg-transparent px-4 text-sm font-bold text-[#151B26] transition-colors hover:text-[#FF6B1A]"
      >
        <span className="flex items-center gap-2.5">
          <Menu className="h-4 w-4 text-[#FF6B1A]" />
          <span>All Categories</span>
        </span>
        <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
      </Link>

      {/* Sharp, clean category list */}
      <nav className="flex-1 rounded-none border border-[#E5E7EB] bg-white py-1">
        <ul className="flex flex-col">
          {categories.map((category) => {
            const Icon = iconMap[category.iconName]
            const isHovered = hoveredSlug === category.slug
            const hasSubMenu = MEGA_MENU_CATEGORIES.some((m) => m.slug === category.slug)

            return (
              <li key={category.id}>
                <Link
                  to={`/categories/${category.slug}`}
                  onMouseEnter={() => setHoveredSlug(hasSubMenu ? category.slug : null)}
                  onFocus={() => setHoveredSlug(hasSubMenu ? category.slug : null)}
                  onClick={() => setHoveredSlug(null)}
                  className={`flex items-center justify-between gap-2 px-4 py-2 text-[13px] font-medium transition-colors ${
                    isHovered
                      ? 'bg-[#FFF4EC] font-semibold text-[#FF6B1A]'
                      : 'text-[#1F242D] hover:bg-[#FFF4EC] hover:text-[#FF6B1A]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isHovered ? 'text-[#FF6B1A]' : 'text-[#4B5563]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{category.name}</span>
                  </span>
                  {hasSubMenu && (
                    <ChevronRight
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isHovered ? 'text-[#FF6B1A]' : 'text-[#CBD5E1]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </li>
            )
          })}
          <li className="mt-1 border-t border-[#F3F4F6] pt-1">
            <Link
              to="/categories"
              onMouseEnter={() => setHoveredSlug(null)}
              className="flex items-center justify-between px-4 py-2 text-[13px] font-semibold text-[#1F242D] transition-colors hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
            >
              <span className="flex items-center gap-3">
                <LayoutGrid className="h-4 w-4 shrink-0 text-[#4B5563]" aria-hidden="true" />
                <span>More Categories</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </nav>

      {/* Clean Text-Only Hover Flyout Card (sharp edges, no images) */}
      {activeMega && (
        <div
          role="region"
          aria-label={`${activeMega.label} subcategories`}
          className="absolute top-0 left-full z-40 h-full min-h-[386px] w-[680px] overflow-y-auto rounded-none border border-l-0 border-[#E5E7EB] bg-white p-6 shadow-xl xl:w-[820px]"
        >
          <div className="mb-4 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
            <h2 className="text-sm font-extrabold text-[#151B26]">
              {activeMega.label}
            </h2>
            <Link
              to={`/categories/${activeMega.slug}`}
              onClick={() => setHoveredSlug(null)}
              className="text-xs font-bold text-[#FF6B1A] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-x-8 gap-y-5 xl:grid-cols-4">
            {activeMega.groups.map((group) => (
              <div key={group.heading}>
                <h3 className="mb-2 text-[13px] font-bold text-[#151B26]">
                  {group.heading}
                </h3>
                <ul className="space-y-1.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        onClick={() => setHoveredSlug(null)}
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
        </div>
      )}
    </aside>
  )
}
