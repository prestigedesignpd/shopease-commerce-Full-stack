import { Star } from 'lucide-react'
import { productService } from '../../services/product.service'
import { SectionHeading } from '../common/SectionHeading'
import { ProductGrid } from '../products/ProductGrid'

export function PopularProductsSection() {
  const popular = productService.getPopularProducts(6)

  return (
    <section
      aria-label="Popular Products"
      className="mt-6 rounded-2xl bg-gradient-to-r from-[#312E81] to-[#4338CA] p-3.5 shadow-sm sm:p-5"
    >
      <SectionHeading
        dark
        icon={<Star className="h-5 w-5 fill-[#FACC15] text-[#FACC15]" aria-hidden="true" />}
        title="Popular Products"
        actionLabel="See All"
        actionTo="/products?filter=popular"
      />
      <ProductGrid products={popular} showRating showCartIcon layout="row" />
    </section>
  )
}
