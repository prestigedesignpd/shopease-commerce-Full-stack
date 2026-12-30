import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Minus,
  Plane,
  Plus,
  ShoppingCart,
  Star,
  X,
  Zap,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '../../components/common/Badge'
import { Container } from '../../components/common/Container'
import { CountdownTimer } from '../../components/common/CountdownTimer'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { CustomerReviewsSection } from '../../components/products/CustomerReviewsSection'
import { ProductCard } from '../../components/products/ProductCard'
import type { MockProduct } from '../../data/mock/products.mock'
import { productService } from '../../services/product.service'
import { useCartStore } from '../../stores/cart.store'
import { useWishlistStore } from '../../stores/wishlist.store'
import { formatCompactCount, formatNaira } from '../../utils/currency'

type DetailTab = 'description' | 'specifications' | 'shipping'

const COLOR_SWATCHES = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#F3F4F6' },
  { name: 'Navy', hex: '#1E3A8A' },
  { name: 'Sand', hex: '#D6BFA6' },
] as const

const KNOWN_BRANDS = [
  'Apple',
  'Samsung',
  'Beats',
  'Amazon',
  'Rolex',
  'Dior',
  'Chanel',
  'Gucci',
  'Calvin Klein',
  'Nike',
  'Adidas',
  'Puma',
  'Lenovo',
  'Asus',
  'Huawei',
  'Oppo',
  'Realme',
  'Vivo',
]

function inferBrand(product: MockProduct): string {
  const haystack = `${product.name} ${product.subtitle}`.toLowerCase()
  const match = KNOWN_BRANDS.find((b) => haystack.includes(b.toLowerCase()))
  if (match) return match
  const categoryDefaults: Record<string, string> = {
    electronics: 'ShopEase Tech',
    'phones-accessories': 'Anker / Generic',
    'fashion-clothing': 'ShopEase Select',
    'home-living': 'HomePro',
    'beauty-personal-care': 'GlowEssence',
    'sports-outdoors': 'ActiveGear',
  }
  return categoryDefaults[product.categorySlug] ?? 'ShopEase Curated'
}

interface VariantConfig {
  showColors: boolean
  optionLabel?: string
  options?: readonly string[]
}

function getVariantConfig(product: MockProduct): VariantConfig {
  const nameLower = `${product.name} ${product.subtitle}`.toLowerCase()
  if (product.categorySlug === 'fashion-clothing') {
    if (nameLower.includes('sneaker') || nameLower.includes('shoe') || nameLower.includes('slipper')) {
      return { showColors: true, optionLabel: 'Size (EU)', options: ['40', '41', '42', '43', '44'] }
    }
    if (nameLower.includes('bag') || nameLower.includes('watch')) {
      return { showColors: true }
    }
    return { showColors: true, optionLabel: 'Size', options: ['S', 'M', 'L', 'XL'] }
  }
  if (product.categorySlug === 'phones-accessories' || product.categorySlug === 'electronics') {
    if (nameLower.includes('iphone') || nameLower.includes('ipad') || nameLower.includes('samsung') || nameLower.includes('phone') || nameLower.includes('tablet')) {
      return { showColors: true, optionLabel: 'Storage', options: ['64GB', '128GB', '256GB'] }
    }
    if (nameLower.includes('laptop') || nameLower.includes('macbook')) {
      return { showColors: false, optionLabel: 'Configuration', options: ['8GB / 256GB', '16GB / 512GB'] }
    }
    if (nameLower.includes('earbud') || nameLower.includes('headset') || nameLower.includes('watch') || nameLower.includes('speaker')) {
      return { showColors: true }
    }
    return { showColors: false, optionLabel: 'Model', options: ['Standard', 'Pro Edition'] }
  }
  if (product.categorySlug === 'beauty-personal-care') {
    return { showColors: false, optionLabel: 'Volume', options: ['50ml', '100ml', '200ml'] }
  }
  if (product.categorySlug === 'home-living') {
    if (nameLower.includes('blender') || nameLower.includes('fryer') || nameLower.includes('kettle')) {
      return { showColors: false, optionLabel: 'Model', options: ['Standard (1.5L)', 'Family (2.5L)'] }
    }
    return { showColors: false }
  }
  if (product.categorySlug === 'sports-outdoors') {
    return { showColors: false, optionLabel: 'Size', options: ['Standard', 'Large'] }
  }
  return { showColors: false }
}

export function ProductDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const product = useMemo(
    () => (slug ? productService.getBySlug(slug) : undefined),
    [slug]
  )

  const variantConfig = useMemo(
    () => (product ? getVariantConfig(product) : { showColors: false }),
    [product]
  )
  const brand = useMemo(() => (product ? inferBrand(product) : ''), [product])

  const [selectedColor, setSelectedColor] = useState<string>('Black')
  const [selectedOption, setSelectedOption] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<DetailTab>('description')
  const [activeThumbIndex, setActiveThumbIndex] = useState(0)
  const [isZoomOpen, setIsZoomOpen] = useState(false)
  const [showStickyBar, setShowStickyBar] = useState(false)

  const addItem = useCartStore((state) => state.addItem)
  const wishlistIds = useWishlistStore((state) => state.productIds)
  const toggleWishlist = useWishlistStore((state) => state.toggleItem)

  useEffect(() => {
    setQuantity(1)
    setActiveThumbIndex(0)
    setIsZoomOpen(false)
    setSelectedColor('Black')
    setSelectedOption(variantConfig.options?.[0] ?? '')
    window.scrollTo({ top: 0 })
  }, [slug, variantConfig.options])

  // Show floating sticky buy bar when scrolling past main product hero
  useEffect(() => {
    const onScroll = () => {
      setShowStickyBar(window.scrollY > 520)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Keyboard controls for full-view image lightbox
  useEffect(() => {
    if (!isZoomOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomOpen(false)
      if (e.key === 'ArrowRight') setActiveThumbIndex((i) => (i + 1) % 4)
      if (e.key === 'ArrowLeft') setActiveThumbIndex((i) => (i - 1 + 4) % 4)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isZoomOpen])

  const relatedProducts = useMemo(() => {
    if (!product) return []
    const sameCategory = productService
      .query({ categorySlug: product.categorySlug, limit: 8 })
      .filter((p) => p.id !== product.id)
    if (sameCategory.length >= 6) return sameCategory.slice(0, 6)
    const fallback = productService
      .getPopularProducts(8)
      .filter((p) => p.id !== product.id && !sameCategory.some((c) => c.id === p.id))
    return [...sameCategory, ...fallback].slice(0, 6)
  }, [product])

  const similarProducts = useMemo(() => {
    if (!product) return []
    const usedIds = new Set([product.id, ...relatedProducts.map((p) => p.id)])
    const sameBrandOrCat = productService
      .query({ categorySlug: product.categorySlug, limit: 16 })
      .filter((p) => !usedIds.has(p.id))
    if (sameBrandOrCat.length >= 6) return sameBrandOrCat.slice(0, 6)
    const more = productService
      .query({ sortBy: 'popular', limit: 20 })
      .filter((p) => !usedIds.has(p.id) && !sameBrandOrCat.some((s) => s.id === p.id))
    return [...sameBrandOrCat, ...more].slice(0, 6)
  }, [product, relatedProducts])

  if (!product) {
    return (
      <Container className="py-16 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-[#EAECF0] bg-white p-8">
          <h1 className="text-xl font-bold text-[#1F242D]">Product not found</h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            This product may have been removed or the link is incorrect.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#FF6B1A] px-6 text-sm font-semibold text-white hover:bg-[#E85A0D]"
          >
            Browse All Products
          </Link>
        </div>
      </Container>
    )
  }

  const savings = Math.max(0, product.originalPrice - product.price)
  const isWishlisted = wishlistIds.includes(product.id)
  const galleryImages = [product.image, product.image, product.image, product.image]

  const variantSummary = [
    variantConfig.showColors ? selectedColor : '',
    selectedOption,
  ]
    .filter(Boolean)
    .join(' • ')

  const handleAddToCart = () => {
    addItem(product, quantity, {
      selectedColor: variantSummary || undefined,
      openDrawer: true,
    })
    toast.success(`${quantity} × ${product.name} added to cart`)
  }

  const handleBuyNow = () => {
    addItem(product, quantity, {
      selectedColor: variantSummary || undefined,
      openDrawer: false,
    })
    navigate('/cart')
  }

  return (
    <div className="w-full bg-white pb-20">
      <Container className="px-0 py-0 sm:px-6 sm:py-5">
      {/* Semantic Breadcrumb */}
      <nav aria-label="Breadcrumb" className="px-4 py-3 sm:mb-4 sm:px-0 sm:py-0">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
          <li className="inline-flex items-center gap-2">
            <Link to="/" className="transition-colors hover:text-[#FF6B1A]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
          </li>
          <li className="inline-flex items-center gap-2">
            <Link
              to={`/categories/${product.categorySlug}`}
              className="transition-colors hover:text-[#FF6B1A]"
            >
              {product.category}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
          </li>
          <li
            aria-current="page"
            className="max-w-[260px] truncate font-medium text-[#1F242D]"
          >
            {product.name}
          </li>
        </ol>
      </nav>

      {/* Main 3-Column Product Area — seamless white surface */}
      <div className="bg-white px-4 py-4 sm:px-0 sm:py-2">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.15fr)_272px]">
          {/* Left: Gallery (Main stage on top + horizontal thumbnails below + arrows) */}
          <div className="flex flex-col gap-3">
            <div className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F8FAFC] p-5 sm:aspect-square sm:p-7">
              {product.discount > 0 && (
                <Badge
                  variant="discount"
                  className="absolute top-3 left-3 z-10 rounded-full px-2.5 py-1 text-xs shadow-xs"
                >
                  -{product.discount}%
                </Badge>
              )}

              {/* Prev / Next image switchers */}
              <button
                type="button"
                onClick={() =>
                  setActiveThumbIndex(
                    (i) => (i - 1 + galleryImages.length) % galleryImages.length
                  )
                }
                aria-label="Previous product image"
                className="absolute top-1/2 left-2.5 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F242D] shadow-sm ring-1 ring-[#E5E7EB] transition-colors hover:bg-[#111827] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                aria-label="Open full-screen image view"
                className="flex h-full w-full cursor-zoom-in items-center justify-center"
              >
                <ImageWithFallback
                  src={galleryImages[activeThumbIndex]}
                  alt={product.name}
                  loading="eager"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveThumbIndex((i) => (i + 1) % galleryImages.length)
                }
                aria-label="Next product image"
                className="absolute top-1/2 right-2.5 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F242D] shadow-sm ring-1 ring-[#E5E7EB] transition-colors hover:bg-[#111827] hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Bottom image counter + Full view button */}
              <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                {activeThumbIndex + 1} / {galleryImages.length}
              </span>

              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                aria-label="Full view product image"
                className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#1F242D] shadow-sm ring-1 ring-[#EAECF0] transition-colors hover:bg-[#FF6B1A] hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Full View</span>
              </button>
            </div>

            {/* Horizontal thumbnails row below main image */}
            <div className="no-scrollbar flex items-center justify-center gap-2.5 overflow-x-auto pb-0.5">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveThumbIndex(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#F8FAFC] p-1 transition-all sm:h-16 sm:w-16 ${
                    idx === activeThumbIndex
                      ? 'border-[#111827] bg-white ring-2 ring-[#111827]/15'
                      : 'border-[#EAECF0] opacity-75 hover:opacity-100 hover:border-[#9CA3AF]'
                  }`}
                >
                  <ImageWithFallback
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Center: Product Details */}
          <div className="flex flex-col">
            {/* Show Flash Deal bar ONLY for actual flash deal products — clean, no background */}
            {product.isFlashDeal && (
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-[#FF6B1A] uppercase">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flash Deal</span>
                </span>
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                  <span>Ends in</span>
                  <CountdownTimer initialSeconds={8077} />
                </div>
              </div>
            )}

            {/* Brand */}
            <p className="mb-1 text-xs font-semibold text-[#6B7280]">
              Brand:{' '}
              <Link
                to={`/products?q=${encodeURIComponent(brand)}`}
                className="font-bold text-[#2563EB] hover:underline"
              >
                {brand}
              </Link>
            </p>

            <h1 className="font-[family-name:var(--font-heading)] text-xl leading-snug font-extrabold tracking-tight text-[#1F242D] sm:text-2xl">
              {product.name}{' '}
              <span className="font-semibold text-[#4B5563]">{product.subtitle}</span>
            </h1>

            {/* Rating */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-3.5 w-3.5 ${n <= Math.round(product.rating)
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'fill-[#E5E7EB] text-[#D1D5DB]'
                      }`}
                  />
                ))}
                <span className="ml-0.5 font-bold text-[#1F242D]">{product.rating}</span>
                <span className="text-[#6B7280]">
                  ({formatCompactCount(product.reviewCount)} reviews)
                </span>
              </span>
            </div>

            {/* Clean Frameless Price Section (no background box) */}
            <div className="mt-4 border-y border-[#F1F5F9] py-3.5">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl font-black tracking-tight text-[#111827] sm:text-[34px]">
                  {formatNaira(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-sm font-medium text-[#9CA3AF] line-through sm:text-base">
                    {formatNaira(product.originalPrice)}
                  </span>
                )}
                {savings > 0 && (
                  <span className="text-xs font-semibold text-[#047857]">
                    Save {formatNaira(savings)}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#6B7280]">
                Est. delivery:{' '}
                <span className="font-semibold text-[#111827]">{product.deliveryEstimate}</span>{' '}
                · Prices in Nigerian Naira (NGN)
              </p>
            </div>

            {/* Contextual Colour Swatches (only when applicable) */}
            {variantConfig.showColors && (
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-bold text-[#1F242D]">
                  Colour: <span className="font-medium text-[#6B7280]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {COLOR_SWATCHES.map((color) => {
                    const isActive = selectedColor === color.name
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color.name)}
                        aria-label={`Select colour ${color.name}`}
                        aria-pressed={isActive}
                        title={color.name}
                        className={`h-8 w-8 rounded-full border border-black/15 transition-all ${isActive
                            ? 'scale-105 ring-2 ring-[#FF6B1A] ring-offset-2'
                            : 'hover:scale-105 hover:ring-2 hover:ring-[#D1D5DB] hover:ring-offset-1'
                          }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    )
                  })}
                </div>
              </div>
            )}

            {/* Contextual Model / Size / Storage / Volume Options */}
            {variantConfig.options && variantConfig.options.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-bold text-[#1F242D]">
                  {variantConfig.optionLabel}:{' '}
                  <span className="font-medium text-[#6B7280]">{selectedOption}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {variantConfig.options.map((opt) => {
                    const active = selectedOption === opt
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(opt)}
                        aria-pressed={active}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${active
                            ? 'border-[#FF6B1A] bg-[#FFF4EC] text-[#FF6B1A]'
                            : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#FF6B1A]'
                          }`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-bold text-[#1F242D]">Quantity:</span>
              <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-9 w-9 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-9 w-9 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="text-xs text-[#6B7280]">
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#E85A0D] active:scale-[0.98]"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#111827] px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1F2937] active:scale-[0.98]"
              >
                <span>Buy Now</span>
              </button>
            </div>

            {/* Wishlist Link */}
            <button
              type="button"
              onClick={() => {
                toggleWishlist(product.id)
                toast.success(
                  isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist'
                )
              }}
              className="mt-3.5 inline-flex items-center justify-center gap-1.5 self-center text-xs font-semibold text-[#4B5563] hover:text-[#E53935] sm:self-start"
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? 'fill-[#E53935] text-[#E53935]' : ''}`}
              />
              <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
            </button>
          </div>

          {/* Right: Trust Card + Shipping Promo */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] p-4">
              <h2 className="mb-3 text-sm font-extrabold text-[#1F242D]">
                Why Shop with ShopEase?
              </h2>
              <ul className="space-y-2.5 text-xs text-[#374151]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                  <span>Fast &amp; reliable shipping from China to Nigeria</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                  <span>Secure &amp; encrypted payments via Paystack</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                  <span>7-day return window for eligible items</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                  <span>24/7 customer support</span>
                </li>
              </ul>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FF7B1A] to-[#EA580C] p-5 text-white shadow-sm">
              <Plane
                className="absolute top-3 right-3 h-10 w-10 -rotate-12 text-white/30"
                aria-hidden="true"
              />
              <p className="text-lg leading-tight font-extrabold">
                Shop Smart.
                <span className="block">Ship Global.</span>
              </p>
              <p className="mt-1.5 text-xs text-white/90">
                Affordable China-sourced &amp; local NG stock delivered to your door.
              </p>
              <Link
                to="/products"
                className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-full bg-[#151B26] px-4 text-xs font-bold text-white hover:bg-[#273042]"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Tabbed Details Card */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_272px] lg:gap-6">
        <div className="min-w-0">
          <section className="mt-4 overflow-hidden border-y border-[#EAECF0] bg-white sm:mt-6 sm:rounded-2xl sm:border">
        <div
          role="tablist"
          aria-label="Product details tabs"
          className="no-scrollbar flex overflow-x-auto border-b border-[#EAECF0] px-4"
        >
          {(
            [
              { id: 'description', label: 'Product Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'shipping', label: 'Shipping & Returns' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 px-4 py-3.5 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${activeTab === tab.id
                  ? 'text-[#1F242D] after:absolute after:right-4 after:bottom-0 after:left-4 after:h-[2.5px] after:rounded-full after:bg-[#FF6B1A]'
                  : 'text-[#6B7280] hover:text-[#1F242D]'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === 'description' && (
            <p className="max-w-3xl text-sm leading-relaxed text-[#374151]">
              Experience reliable quality and great value with the{' '}
              <strong className="text-[#1F242D]">
                {product.name} ({product.subtitle})
              </strong>{' '}
              by <strong className="text-[#1F242D]">{brand}</strong>. Carefully selected for
              Nigerian shoppers, this item balances everyday durability, modern design, and
              competitive cross-border pricing.
            </p>
          )}

          {activeTab === 'specifications' && (
            <div className="overflow-x-auto">
              <table className="w-full max-w-2xl text-left text-xs sm:text-sm">
                <tbody className="divide-y divide-[#F3F4F6]">
                  <tr>
                    <th className="w-44 py-2.5 font-semibold text-[#6B7280]">SKU</th>
                    <td className="py-2.5 text-[#1F242D]">{product.id}</td>
                  </tr>
                  <tr>
                    <th className="py-2.5 font-semibold text-[#6B7280]">Brand</th>
                    <td className="py-2.5 text-[#1F242D]">{brand}</td>
                  </tr>
                  <tr>
                    <th className="py-2.5 font-semibold text-[#6B7280]">Category</th>
                    <td className="py-2.5 text-[#1F242D]">{product.category}</td>
                  </tr>
                  <tr>
                    <th className="py-2.5 font-semibold text-[#6B7280]">Model / Variant</th>
                    <td className="py-2.5 text-[#1F242D]">{product.subtitle}</td>
                  </tr>
                  {variantSummary && (
                    <tr>
                      <th className="py-2.5 font-semibold text-[#6B7280]">Selected Option</th>
                      <td className="py-2.5 text-[#1F242D]">{variantSummary}</td>
                    </tr>
                  )}
                  <tr>
                    <th className="py-2.5 font-semibold text-[#6B7280]">Source</th>
                    <td className="py-2.5 text-[#1F242D]">
                      {product.source === 'NIGERIA' ? 'Nigeria Warehouse' : 'China Supplier'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="max-w-2xl space-y-3 text-sm text-[#374151]">
              <p>
                <strong>Estimated Delivery:</strong> {product.deliveryEstimate}{' '}
                {product.source === 'CHINA'
                  ? 'via consolidated air/sea cargo from China to Nigeria.'
                  : 'within Nigeria from our local fulfilment stock.'}
              </p>
              <p>
                <strong>Shipping Fee:</strong> Free on qualifying orders over ₦30,000
                (final fee confirmed by the server at checkout).
              </p>
              <p>
                <strong>Returns:</strong> Eligible unused items can be requested for
                return within 7 days of delivery.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Separate Customer Reviews Section */}
          <div className="px-4 sm:px-0">
            <CustomerReviewsSection
              rating={product.rating}
              reviewCount={product.reviewCount}
            />
          </div>
        </div>

        {/* Sticky Desktop Add-to-Cart Column beside Description & Reviews */}
        <aside className="hidden lg:block">
          <div className="sticky top-[116px] mt-6">
            <div className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-14 w-14 shrink-0 rounded-xl bg-[#F8FAFC] object-contain p-1.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#1F242D]">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#111827]">
                    {formatNaira(product.price)}
                  </p>
                  {variantSummary && (
                    <p className="truncate text-[10.5px] text-[#6B7280]">
                      {variantSummary}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-y border-[#F1F5F9] py-2 text-xs">
                <span className="text-[#6B7280]">Qty</span>
                <div className="inline-flex items-center rounded-lg border border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-7 w-7 items-center justify-center text-[#374151] hover:bg-[#F8FAFC]"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-7 text-center text-xs font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-7 w-7 items-center justify-center text-[#374151] hover:bg-[#F8FAFC]"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] text-xs font-semibold text-white transition-all hover:bg-[#E85A0D] active:scale-[0.98]"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#111827] text-xs font-semibold text-white transition-all hover:bg-[#1F2937] active:scale-[0.98]"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Customers Also Bought — matches products page card style */}
      {relatedProducts.length > 0 && (
        <section aria-label="Customers also bought" className="mt-8 px-4 sm:mt-10 sm:px-0">
          <div className="mb-3 flex items-baseline justify-between border-b border-[#F1F5F9] pb-2">
            <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-tight text-[#1F242D] sm:text-lg">
              Customers Also Bought
            </h2>
            <Link
              to={`/categories/${product.categorySlug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6B1A] transition-colors hover:text-[#E85A0D] hover:underline"
            >
              <span>See All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:gap-2.5 lg:overflow-x-visible">
            {relatedProducts.map((rel) => (
              <div
                key={rel.id}
                className="flex w-[44%] shrink-0 snap-start flex-col sm:w-[29%] md:w-[23%] lg:w-auto"
              >
                <ProductCard product={rel} showRating showCartIcon hideBorder />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar Products — new section matching products page card style */}
      {similarProducts.length > 0 && (
        <section aria-label="Similar products" className="mt-8 px-4 sm:mt-10 sm:px-0">
          <div className="mb-3 flex items-baseline justify-between border-b border-[#F1F5F9] pb-2">
            <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-tight text-[#1F242D] sm:text-lg">
              Similar Products
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6B1A] transition-colors hover:text-[#E85A0D] hover:underline"
            >
              <span>See All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:gap-2.5 lg:overflow-x-visible">
            {similarProducts.map((sim) => (
              <div
                key={sim.id}
                className="flex w-[44%] shrink-0 snap-start flex-col sm:w-[29%] md:w-[23%] lg:w-auto"
              >
                <ProductCard product={sim} showRating showCartIcon hideBorder />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Floating Action Bar on Scroll */}
      <div
        className={`fixed right-0 bottom-3 left-0 z-40 px-3 transition-all duration-300 lg:hidden ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-6 opacity-0'
        }`}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111827]/95 px-3.5 py-2.5 text-white shadow-2xl backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={product.image}
              alt={product.name}
              className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain p-1"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white sm:text-sm">
                {product.name}
              </p>
              <p className="text-xs font-extrabold text-[#FFE047]">
                {formatNaira(product.price)}
                {variantSummary && (
                  <span className="ml-1.5 hidden text-[10px] font-medium text-white/65 sm:inline">
                    · {variantSummary}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleBuyNow}
              className="hidden h-9 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#111827] sm:inline-flex"
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FF6B1A] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#E85A0D]"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-View Image Lightbox Modal */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Full view product image"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="mb-3 flex w-full max-w-4xl items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-sm font-bold">{product.name}</p>
              <p className="text-xs text-white/70">
                Image {activeThumbIndex + 1} of {galleryImages.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Close full view"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative flex max-h-[72vh] w-full max-w-4xl flex-1 items-center justify-center rounded-2xl bg-white p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setActiveThumbIndex(
                  (i) => (i - 1 + galleryImages.length) % galleryImages.length
                )
              }
              aria-label="Previous image"
              className="absolute left-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1F242D] shadow-md ring-1 ring-[#E5E7EB] hover:bg-[#FF6B1A] hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <ImageWithFallback
              src={galleryImages[activeThumbIndex]}
              alt={`${product.name} full view ${activeThumbIndex + 1}`}
              className="max-h-[62vh] w-full object-contain"
            />

            <button
              type="button"
              onClick={() =>
                setActiveThumbIndex((i) => (i + 1) % galleryImages.length)
              }
              aria-label="Next image"
              className="absolute right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1F242D] shadow-md ring-1 ring-[#E5E7EB] hover:bg-[#FF6B1A] hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div
            className="mt-3 flex items-center gap-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            {galleryImages.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveThumbIndex(idx)}
                aria-label={`Switch to image ${idx + 1}`}
                className={`h-14 w-14 overflow-hidden rounded-xl border-2 bg-white p-1 transition-all ${idx === activeThumbIndex
                    ? 'scale-105 border-[#FF6B1A]'
                    : 'border-white/30 opacity-70 hover:opacity-100'
                  }`}
              >
                <ImageWithFallback
                  src={img}
                  alt={`${product.name} thumb ${idx + 1}`}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      )}
      </Container>
    </div>
  )
}
