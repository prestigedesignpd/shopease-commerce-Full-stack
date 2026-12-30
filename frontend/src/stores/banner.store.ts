import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { heroSlides, type HeroSlide } from '../data/mock/homepage.mock'

export type BannerStatus = 'Active' | 'Scheduled' | 'Inactive'
export type BannerPosition = 'Homepage Slider' | 'Promo Card' | 'Top Banner' | 'Category Banner'

export interface ManagedBanner {
  id: string
  title: string
  headlineLine2: string
  subtitle: string
  position: BannerPosition
  status: BannerStatus
  schedule: string
  link: string
  ctaLabel: string
  badgeTop: string
  badgeHighlight: string
  badgeBottom: string
  clicks: number
  conversionRate: number
  gradient: string
  bgClassName: string
  imageUrl?: string
  cloudinaryPublicId?: string | null
  sortOrder?: number
}

export interface ApiBannerRow {
  id: string
  title: string
  subtitle?: string | null
  position?: string | null
  image_url?: string | null
  cloudinary_public_id?: string | null
  link_url?: string | null
  cta_label?: string | null
  status?: string | null
  sort_order?: number | null
  clicks?: number | null
}

export function positionToApi(position: BannerPosition): string {
  if (position === 'Top Banner') return 'top_banner'
  if (position === 'Category Banner') return 'category_banner'
  if (position === 'Promo Card') return 'promo_card'
  return 'homepage_slider'
}

export function positionFromApi(raw?: string | null): BannerPosition {
  if (raw === 'top_banner') return 'Top Banner'
  if (raw === 'category_banner') return 'Category Banner'
  if (raw === 'promo_card') return 'Promo Card'
  return 'Homepage Slider'
}

export function statusToApi(status: BannerStatus): 'active' | 'scheduled' | 'inactive' {
  if (status === 'Scheduled') return 'scheduled'
  if (status === 'Inactive') return 'inactive'
  return 'active'
}

export function statusFromApi(raw?: string | null): BannerStatus {
  if (raw === 'scheduled') return 'Scheduled'
  if (raw === 'inactive') return 'Inactive'
  return 'Active'
}

export function mapApiBannerToManaged(row: ApiBannerRow): ManagedBanner {
  return {
    id: row.id,
    title: row.title || 'ShopEase Banner',
    headlineLine2: '',
    subtitle: row.subtitle || '',
    position: positionFromApi(row.position),
    status: statusFromApi(row.status),
    schedule: 'Always Live',
    link: row.link_url || '/products',
    ctaLabel: row.cta_label || 'Shop Now',
    badgeTop: '',
    badgeHighlight: '',
    badgeBottom: '',
    clicks: Number(row.clicks ?? 0),
    conversionRate: 0,
    gradient: 'from-[#EA580C] to-[#F97316]',
    bgClassName: 'hero-orange-bg',
    imageUrl: row.image_url || undefined,
    cloudinaryPublicId: row.cloudinary_public_id ?? null,
    sortOrder: Number(row.sort_order ?? 0),
  }
}

const seedBanners: ManagedBanner[] = heroSlides.map((slide, idx) => ({
  id: slide.id,
  title: slide.headlineLine1,
  headlineLine2: slide.headlineLine2,
  subtitle: slide.subtitle,
  position: 'Homepage Slider',
  status: 'Active',
  schedule: 'Always Live',
  link: slide.ctaTo,
  ctaLabel: slide.ctaLabel,
  badgeTop: slide.badgeTop,
  badgeHighlight: slide.badgeHighlight,
  badgeBottom: slide.badgeBottom,
  clicks: [15210, 12480, 9840, 8320, 7890][idx] ?? 4200,
  conversionRate: [5.8, 4.9, 4.2, 6.1, 3.9][idx] ?? 3.5,
  gradient:
    slide.bgClassName === 'promo-dark-bg'
      ? 'from-[#1E293B] to-[#334155]'
      : slide.bgClassName === 'promo-purple-bg'
        ? 'from-[#6D28D9] to-[#4F46E5]'
        : 'from-[#EA580C] to-[#F97316]',
  bgClassName: slide.bgClassName,
  imageUrl: slide.image,
}))

interface BannerStoreState {
  banners: ManagedBanner[]
  setBanners: (banners: ManagedBanner[]) => void
  addBanner: (banner: Omit<ManagedBanner, 'id' | 'clicks' | 'conversionRate'> & { id?: string }) => ManagedBanner
  updateBanner: (id: string, patch: Partial<ManagedBanner>) => void
  deleteBanner: (id: string) => void
  duplicateBanner: (id: string) => ManagedBanner | null
  toggleStatus: (id: string) => BannerStatus | null
  getActiveHeroSlides: () => HeroSlide[]
}

export const useBannerStore = create<BannerStoreState>()(
  persist(
    (set, get) => ({
      banners: seedBanners,
      setBanners: (banners) => set({ banners }),
      addBanner: (input) => {
        const created: ManagedBanner = {
          ...input,
          id: input.id ?? `slide-${Date.now()}`,
          clicks: 0,
          conversionRate: 0,
        }
        set((state) => ({ banners: [created, ...state.banners] }))
        return created
      },
      updateBanner: (id, patch) => {
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        }))
      },
      deleteBanner: (id) => {
        set((state) => ({
          banners: state.banners.filter((b) => b.id !== id),
        }))
      },
      duplicateBanner: (id) => {
        const target = get().banners.find((b) => b.id === id)
        if (!target) return null
        const copy: ManagedBanner = {
          ...target,
          id: `slide-${Date.now()}`,
          title: `${target.title} (Copy)`,
          status: 'Inactive',
          clicks: 0,
          conversionRate: 0,
        }
        set((state) => ({ banners: [copy, ...state.banners] }))
        return copy
      },
      toggleStatus: (id) => {
        const target = get().banners.find((b) => b.id === id)
        if (!target) return null
        const nextStatus: BannerStatus = target.status === 'Active' ? 'Inactive' : 'Active'
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)),
        }))
        return nextStatus
      },
      getActiveHeroSlides: () => {
        const activeHero = get().banners.filter(
          (b) => b.position === 'Homepage Slider' && b.status === 'Active' && b.imageUrl
        )
        if (activeHero.length === 0) return [...heroSlides]
        return activeHero.map((b) => ({
          id: b.id,
          headlineLine1: b.title,
          headlineLine2: b.headlineLine2 || '',
          subtitle: b.subtitle,
          ctaLabel: b.ctaLabel || 'Shop Now',
          ctaTo: b.link || '/products',
          badgeTop: b.badgeTop || '',
          badgeHighlight: b.badgeHighlight || '',
          badgeBottom: b.badgeBottom || '',
          image: b.imageUrl || heroSlides[0].image,
          imageAlt: `${b.title} promotional banner`,
          bgClassName: b.bgClassName || 'hero-orange-bg',
        }))
      },
    }),
    {
      name: 'shopease-banners-store',
    }
  )
)
