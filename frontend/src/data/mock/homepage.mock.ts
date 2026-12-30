import { bannerAssets, promoAssets } from '../../assets'

export interface HeroSlide {
  id: string
  headlineLine1: string
  headlineLine2: string
  subtitle: string
  ctaLabel: string
  ctaTo: string
  badgeTop: string
  badgeHighlight: string
  badgeBottom: string
  image: string
  imageAlt: string
  bgClassName: string
}

export interface TrustBenefit {
  id: string
  title: string
  subtitle: string
  iconName: 'shield' | 'truck' | 'headset' | 'tag' | 'rotate-ccw'
}

export interface PromoCard {
  id: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaTo: string
  image: string
  imageAlt: string
  theme: 'peach' | 'dark' | 'purple'
  showCrown?: boolean
}

export const announcementConfig = {
  highlight: 'Free Shipping on orders over ₦30,000',
  secondary: 'Delivery in 7–21 days from China',
} as const

export const heroSlides: readonly HeroSlide[] = [
  {
    id: 'slide-1',
    headlineLine1: 'Big Savings.',
    headlineLine2: 'Bigger Smiles!',
    subtitle: 'Premium Products at Unbeatable Prices',
    ctaLabel: 'Shop Now',
    ctaTo: '/products',
    badgeTop: 'UP TO',
    badgeHighlight: '70%',
    badgeBottom: 'OFF',
    image: bannerAssets.heroGadgetsComposition,
    imageAlt: 'Featured wireless earbuds, smartphone, smartwatch, and leather handbag',
    bgClassName: 'hero-orange-bg',
  },
  {
    id: 'slide-2',
    headlineLine1: 'Trending Gear.',
    headlineLine2: 'Fast Local Stock!',
    subtitle: 'Selected Essentials Ready to Ship in Nigeria',
    ctaLabel: 'Explore Now',
    ctaTo: '/deals',
    badgeTop: 'UP TO',
    badgeHighlight: '60%',
    badgeBottom: 'OFF',
    image: promoAssets.promoBestSellersHeadphones,
    imageAlt: 'Over-ear wireless headphones on dark background',
    bgClassName: 'promo-dark-bg',
  },
  {
    id: 'slide-3',
    headlineLine1: 'Fresh Styles.',
    headlineLine2: 'New Arrivals!',
    subtitle: 'Direct from Verified China Suppliers to Your Door',
    ctaLabel: 'View New In',
    ctaTo: '/products?filter=new',
    badgeTop: 'FROM',
    badgeHighlight: '₦1,999',
    badgeBottom: 'ONLY',
    image: promoAssets.promoTodaysDealsCart,
    imageAlt: 'Mini shopping cart filled with gift boxes',
    bgClassName: 'promo-purple-bg',
  },
  {
    id: 'slide-4',
    headlineLine1: 'Upgrade Home.',
    headlineLine2: 'Cook Smarter!',
    subtitle: 'Air Fryers, Blenders & Everyday Living Picks',
    ctaLabel: 'Shop Home',
    ctaTo: '/categories/home-living',
    badgeTop: 'SAVE',
    badgeHighlight: '68%',
    badgeBottom: 'TODAY',
    image: bannerAssets.heroGadgetsComposition,
    imageAlt: 'Curated home and lifestyle products',
    bgClassName: 'hero-orange-bg',
  },
  {
    id: 'slide-5',
    headlineLine1: 'Top Picks.',
    headlineLine2: 'Best Value!',
    subtitle: 'Pay Securely in Naira with Paystack',
    ctaLabel: 'Shop Deals',
    ctaTo: '/deals',
    badgeTop: 'UP TO',
    badgeHighlight: '65%',
    badgeBottom: 'OFF',
    image: promoAssets.promoTodaysDealsCart,
    imageAlt: 'Special bundle deals in shopping cart',
    bgClassName: 'promo-purple-bg',
  },
]

export const trustBenefits: readonly TrustBenefit[] = [
  {
    id: 'ben-1',
    title: 'Secure Payments',
    subtitle: 'Your data is safe',
    iconName: 'shield',
  },
  {
    id: 'ben-2',
    title: 'Fast & Reliable Shipping',
    subtitle: 'From China to Nigeria',
    iconName: 'truck',
  },
  {
    id: 'ben-3',
    title: '24/7 Support',
    subtitle: "We're here to help",
    iconName: 'headset',
  },
  {
    id: 'ben-4',
    title: 'Best Prices',
    subtitle: 'Shop more, save more',
    iconName: 'tag',
  },
  {
    id: 'ben-5',
    title: 'Easy Returns',
    subtitle: 'Hassle-free returns',
    iconName: 'rotate-ccw',
  },
]

export const promoCards: readonly PromoCard[] = [
  {
    id: 'promo-1',
    title: 'New Arrivals',
    subtitle: 'Discover the latest trends',
    ctaLabel: 'Shop Now',
    ctaTo: '/products?filter=new',
    image: promoAssets.promoNewArrivalsSneakers,
    imageAlt: 'Modern running sneakers on warm peach background',
    theme: 'peach',
  },
  {
    id: 'promo-2',
    title: 'Best Sellers',
    subtitle: 'Shop the most loved products',
    ctaLabel: 'Shop Now',
    ctaTo: '/products?filter=best-sellers',
    image: promoAssets.promoBestSellersHeadphones,
    imageAlt: 'Matte black wireless over-ear headphones',
    theme: 'dark',
    showCrown: true,
  },
  {
    id: 'promo-3',
    title: "Today's Deals",
    subtitle: 'Up to 60% OFF',
    ctaLabel: 'Shop Now',
    ctaTo: '/deals',
    image: promoAssets.promoTodaysDealsCart,
    imageAlt: 'Shopping cart filled with wrapped gift boxes',
    theme: 'purple',
  },
]
