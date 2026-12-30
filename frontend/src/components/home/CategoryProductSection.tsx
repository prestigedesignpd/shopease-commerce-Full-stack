import type { ReactNode } from 'react'
import { productService } from '../../services/product.service'
import { SectionHeading } from '../common/SectionHeading'
import { ProductGrid } from '../products/ProductGrid'

interface CategoryProductSectionProps {
  title: string
  categorySlug: string
  icon: ReactNode
  limit?: number
  bgClassName?: string
}

export function CategoryProductSection({
  title,
  categorySlug,
  icon,
  limit = 6,
  bgClassName = 'bg-[#1F2937]',
}: CategoryProductSectionProps) {
  const products = productService.query({ categorySlug, limit })

  if (products.length === 0) return null

  return (
    <section
      aria-label={title}
      className={`mt-6 rounded-2xl p-3.5 shadow-sm sm:p-5 ${bgClassName}`}
    >
      <SectionHeading
        dark
        icon={icon}
        title={title}
        actionLabel="See All"
        actionTo={`/categories/${categorySlug}`}
      />
      <ProductGrid products={products} showRating showCartIcon layout="row" />
    </section>
  )
}
