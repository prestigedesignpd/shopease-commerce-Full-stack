import { Link } from 'react-router-dom'
import { env } from '../../config/env'
import { catalogApi } from '../../services/api/catalog.api'
import { homepageService } from '../../services/homepage.service'
import { useBannerStore } from '../../stores/banner.store'
import { buildCloudinarySrcSet, optimizeCloudinaryUrl } from '../../utils/cloudinary'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function PromoCards() {
  const banners = useBannerStore((s) => s.banners)
  const managedPromos = banners
    .filter((b) => b.position === 'Promo Card' && b.status === 'Active' && b.imageUrl)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .slice(0, 3)

  const fallbackPromos = homepageService.getPromoCards()

  const cards =
    managedPromos.length > 0
      ? managedPromos.map((b) => ({
          id: b.id,
          title: b.title,
          image: b.imageUrl!,
          imageAlt: b.title || 'ShopEase collection promo',
          ctaTo: b.link || '/products',
          isLive: UUID_REGEX.test(b.id),
        }))
      : fallbackPromos.map((p) => ({
          id: p.id,
          title: p.title,
          image: p.image,
          imageAlt: p.imageAlt || p.title,
          ctaTo: p.ctaTo,
          isLive: false,
        }))

  return (
    <section aria-label="Curated collections" className="mt-6">
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pb-0">
        {cards.map((card) => (
          <Link
            key={card.id}
            to={card.ctaTo}
            onClick={() => {
              if (env.isApiMode && card.isLive) {
                void catalogApi.trackBannerClick(card.id)
              }
            }}
            aria-label={card.title}
            className="group relative block w-[82%] shrink-0 snap-start overflow-hidden rounded-lg bg-[#F4F4F5] aspect-[16/9] transition-shadow hover:shadow-md sm:w-auto sm:rounded-xl"
          >
            <img
              src={optimizeCloudinaryUrl(card.image, { width: 800, crop: 'limit' })}
              srcSet={buildCloudinarySrcSet(card.image, [480, 640, 800], 'limit')}
              sizes="(max-width: 640px) 82vw, 33vw"
              alt={card.imageAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            />
          </Link>
        ))}
      </div>
    </section>
  )
}
