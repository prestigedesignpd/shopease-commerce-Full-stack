import { ArrowRight, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryService } from '../../services/category.service'
import { ImageWithFallback } from '../common/ImageWithFallback'
import { SectionHeading } from '../common/SectionHeading'

export function CategoryGrid() {
  const categories = categoryService.getAll().slice(0, 9)

  return (
    <section
      aria-label="Shop by Category"
      className="mt-6 rounded-2xl bg-gradient-to-br from-[#0F1E46] via-[#13265A] to-[#1D3576] p-4 shadow-sm sm:p-5"
    >
      <SectionHeading
        dark
        icon={<LayoutGrid className="h-5 w-5 text-[#FFE047]" aria-hidden="true" />}
        title="Shop by Category"
        actionLabel="See All"
        actionTo="/categories"
      />

      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible lg:grid-cols-10">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/categories/${category.slug}`}
            className="group flex w-[104px] shrink-0 snap-start flex-col items-center justify-between rounded-2xl bg-white p-2.5 text-center shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-lg sm:w-auto"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#F8FAFC] p-1.5 transition-colors group-hover:bg-[#FFF4EC] sm:h-[68px] sm:w-[68px]">
              <ImageWithFallback
                src={category.image}
                alt={category.name}
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <span className="mt-2 line-clamp-2 text-[11px] leading-tight font-bold text-[#1F242D] group-hover:text-[#FF6B1A]">
              {category.name}
            </span>
          </Link>
        ))}

        {/* View More Card */}
        <Link
          to="/categories"
          className="group flex w-[104px] shrink-0 snap-start flex-col items-center justify-between rounded-2xl border border-white/25 bg-white/10 p-2.5 text-center text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-1 hover:bg-white hover:text-[#1F242D] sm:w-auto"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/15 transition-colors group-hover:bg-[#FFF4EC] group-hover:text-[#FF6B1A] sm:h-[68px] sm:w-[68px]">
            <ArrowRight className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="mt-2 text-[11px] leading-tight font-bold">
            More Categories
          </span>
        </Link>
      </div>
    </section>
  )
}
