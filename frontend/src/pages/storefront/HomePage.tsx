import {
  Dumbbell,
  Home,
  Shirt,
  Smartphone,
  Sparkles,
  Tv,
} from 'lucide-react'
import { Container } from '../../components/common/Container'
import { CategoryGrid } from '../../components/home/CategoryGrid'
import { CategoryProductSection } from '../../components/home/CategoryProductSection'
import { FlashDealsSection } from '../../components/home/FlashDealsSection'
import { HeroCarousel } from '../../components/home/HeroCarousel'
import { PopularProductsSection } from '../../components/home/PopularProductsSection'
import { PromoCards } from '../../components/home/PromoCards'

export function HomePage() {
  return (
    <Container className="pb-6">
      <HeroCarousel />
      <FlashDealsSection />
      <CategoryGrid />
      <PromoCards />
      <PopularProductsSection />

      {/* Category Product Showcase Sections */}
      <CategoryProductSection
        title="Phones & Accessories"
        categorySlug="phones-accessories"
        bgClassName="bg-[#9A3412]"
        icon={<Smartphone className="h-5 w-5 text-[#FDBA74]" aria-hidden="true" />}
      />
      <CategoryProductSection
        title="Electronics & Gadgets"
        categorySlug="electronics"
        bgClassName="bg-[#1E3A8A]"
        icon={<Tv className="h-5 w-5 text-[#93C5FD]" aria-hidden="true" />}
      />
      <CategoryProductSection
        title="Fashion & Clothing"
        categorySlug="fashion-clothing"
        bgClassName="bg-[#581C87]"
        icon={<Shirt className="h-5 w-5 text-[#D8B4FE]" aria-hidden="true" />}
      />
      <CategoryProductSection
        title="Home & Living"
        categorySlug="home-living"
        bgClassName="bg-[#065F46]"
        icon={<Home className="h-5 w-5 text-[#6EE7B7]" aria-hidden="true" />}
      />
      <CategoryProductSection
        title="Beauty & Personal Care"
        categorySlug="beauty-personal-care"
        bgClassName="bg-[#9D174D]"
        icon={<Sparkles className="h-5 w-5 text-[#F9A8D4]" aria-hidden="true" />}
      />
      <CategoryProductSection
        title="Sports & Outdoors"
        categorySlug="sports-outdoors"
        bgClassName="bg-[#1E293B]"
        icon={<Dumbbell className="h-5 w-5 text-[#FCD34D]" aria-hidden="true" />}
      />
    </Container>
  )
}
