import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { env } from '../../config/env'
import { catalogApi } from '../../services/api/catalog.api'
import {
  mapApiBannerToManaged,
  useBannerStore,
  type ApiBannerRow,
} from '../../stores/banner.store'
import { buildCloudinarySrcSet, optimizeCloudinaryUrl } from '../../utils/cloudinary'
import { CategoryMenu } from '../layout/CategoryMenu'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function HeroCarousel() {
  const banners = useBannerStore((s) => s.banners)
  const setBanners = useBannerStore((s) => s.setBanners)
  const getActiveHeroSlides = useBannerStore((s) => s.getActiveHeroSlides)
  const slides = getActiveHeroSlides()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const mobileTrackRef = useRef<HTMLDivElement>(null)
  const isManualScrollingRef = useRef(false)

  const safeIndex = activeIndex >= slides.length ? 0 : activeIndex

  // Hydrate live active hero banners from Supabase in API mode
  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    catalogApi
      .getHomepage()
      .then((payload) => {
        if (!active) return
        const data = payload as { banners?: ApiBannerRow[] }
        if (Array.isArray(data?.banners) && data.banners.length > 0) {
          setBanners(data.banners.map(mapApiBannerToManaged))
        }
      })
      .catch(() => {
        // Leave existing cached banners visible if backend is temporarily unreachable
      })
    return () => {
      active = false
    }
  }, [setBanners])

  // Auto-slide timer (drives both desktop fade/swap and mobile horizontal track)
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % slides.length
        const track = mobileTrackRef.current
        if (track && !isManualScrollingRef.current) {
          const card = track.children[next] as HTMLElement | undefined
          if (card) {
            track.scrollTo({
              left: card.offsetLeft - track.offsetLeft,
              behavior: 'smooth',
            })
          }
        }
        return next
      })
    }, 5500)
    return () => window.clearInterval(timer)
  }, [slides.length, isPaused, banners])

  const scrollToSlide = (idx: number) => {
    setActiveIndex(idx)
    const track = mobileTrackRef.current
    const card = track?.children[idx] as HTMLElement | undefined
    if (track && card) {
      track.scrollTo({
        left: card.offsetLeft - track.offsetLeft,
        behavior: 'smooth',
      })
    }
  }

  const handleMobileScroll = () => {
    const track = mobileTrackRef.current
    if (!track || slides.length <= 1) return
    const scrollLeft = track.scrollLeft
    let closest = 0
    let minDist = Infinity
    Array.from(track.children).forEach((child, idx) => {
      const el = child as HTMLElement
      const dist = Math.abs(el.offsetLeft - track.offsetLeft - scrollLeft)
      if (dist < minDist) {
        minDist = dist
        closest = idx
      }
    })
    if (closest !== activeIndex) {
      setActiveIndex(closest)
    }
  }

  const handleBannerClick = (slideId: string) => {
    if (env.isApiMode && UUID_REGEX.test(slideId)) {
      void catalogApi.trackBannerClick(slideId)
    }
  }

  const activeSlide = slides[safeIndex]
  const goPrev = () =>
    scrollToSlide((safeIndex - 1 + slides.length) % slides.length)
  const goNext = () =>
    scrollToSlide((safeIndex + 1) % slides.length)

  return (
    <section aria-label="Featured promotions" className="pt-4">
      <div className="flex gap-4">
        {/* Left Sidebar Category Menu (Desktop) */}
        <CategoryMenu />

        {/* Right: Call to Order Bar + Pure Full-Image Responsive Hero Slider */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {/* Call to Order bar */}
          <div className="flex min-h-10 items-center justify-center border-b border-[#E5E7EB]/80 py-1.5 sm:justify-start">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-['Plus_Jakarta_Sans',sans-serif] tracking-tight sm:justify-start">
              <span className="text-[11px] font-bold tracking-[0.14em] text-[#6B7280] uppercase">
                Call to Order
              </span>
              <span className="hidden h-3.5 w-px bg-[#D1D5DB] sm:inline-block" aria-hidden="true" />
              <a
                href="tel:+2348034567890"
                className="text-[15px] font-extrabold whitespace-nowrap text-[#151B26] tabular-nums transition-colors hover:text-[#FF6B1A] sm:text-base"
              >
                0803 456 7890
              </a>
              <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
              <a
                href="tel:+2348091234567"
                className="text-[15px] font-extrabold whitespace-nowrap text-[#151B26] tabular-nums transition-colors hover:text-[#FF6B1A] sm:text-base"
              >
                0809 123 4567
              </a>
            </div>
          </div>

          {/* Mobile & Tablet: Separate swipeable rounded banner cards with peek + auto-slide */}
          <div
            className="lg:hidden"
            onTouchStart={() => {
              isManualScrollingRef.current = true
              setIsPaused(true)
            }}
            onTouchEnd={() => {
              isManualScrollingRef.current = false
              setIsPaused(false)
            }}
          >
            <div
              ref={mobileTrackRef}
              onScroll={handleMobileScroll}
              className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {slides.map((slide) => (
                <Link
                  key={slide.id}
                  to={slide.ctaTo || '/products'}
                  onClick={() => handleBannerClick(slide.id)}
                  aria-label={slide.imageAlt || slide.headlineLine1 || 'Promotional banner'}
                  className="block w-[92%] shrink-0 snap-start overflow-hidden rounded-lg bg-[#F4F4F5] aspect-[8/3] sm:w-[90%] sm:rounded-xl sm:aspect-[8/3]"
                >
                  <img
                    src={optimizeCloudinaryUrl(slide.image, { width: 960, crop: 'limit' })}
                    srcSet={buildCloudinarySrcSet(slide.image, [480, 768, 960], 'limit')}
                    sizes="(max-width: 640px) 92vw, 90vw"
                    alt={slide.imageAlt || slide.headlineLine1 || 'ShopEase promotion'}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-contain object-center"
                  />
                </Link>
              ))}
            </div>

            {slides.length > 1 && (
              <div
                className="mt-1.5 flex items-center justify-center gap-1.5"
                role="tablist"
                aria-label="Hero slide pagination"
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => scrollToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === safeIndex ? 'w-5 bg-[#FF6B1A]' : 'w-1.5 bg-[#CBD5E1]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Desktop: Full-width rounded single hero slider with hover arrows + dots */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="group relative hidden w-full overflow-hidden rounded-xl bg-[#F4F4F5] aspect-[8/3] lg:block"
          >
            {activeSlide ? (
              <Link
                to={activeSlide.ctaTo || '/products'}
                onClick={() => handleBannerClick(activeSlide.id)}
                aria-label={activeSlide.imageAlt || activeSlide.headlineLine1 || 'Promotional banner'}
                className="block h-full w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B1A]"
              >
                <img
                  src={optimizeCloudinaryUrl(activeSlide.image, { width: 1600, crop: 'limit' })}
                  srcSet={buildCloudinarySrcSet(activeSlide.image, [960, 1280, 1600], 'limit')}
                  sizes="1100px"
                  alt={activeSlide.imageAlt || activeSlide.headlineLine1 || 'ShopEase promotion'}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.01]"
                />
              </Link>
            ) : null}

            {/* Prev / Next Arrows (appear on hover on desktop) */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous banner"
                  className="absolute top-1/2 left-2.5 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-[2px] opacity-0 transition-opacity hover:bg-black/55 group-hover:opacity-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next banner"
                  className="absolute top-1/2 right-2.5 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-[2px] opacity-0 transition-opacity hover:bg-black/55 group-hover:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            {/* Minimal Pagination Dots */}
            {slides.length > 1 && (
              <div
                className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5"
                role="tablist"
                aria-label="Hero slide pagination"
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => scrollToSlide(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeIndex
                        ? 'w-5 bg-white shadow-sm'
                        : 'w-2 bg-white/55 hover:bg-white/85'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
