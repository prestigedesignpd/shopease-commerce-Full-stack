export interface MockCategory {
  id: string
  name: string
  slug: string
  image: string
  description: string
  iconName:
    | 'smartphone'
    | 'tv'
    | 'shirt'
    | 'home'
    | 'sparkles'
    | 'dumbbell'
    | 'gamepad'
    | 'heart-pulse'
    | 'wrench'
  productCount: number
  isActive: boolean
}

// Development-only sample categories using transparent-background cutout product photography.
export const mockCategories: readonly MockCategory[] = [
  {
    id: 'CAT-001',
    name: 'Phones & Accessories',
    slug: 'phones-accessories',
    image:
      'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp',
    description: 'Smartphones, shockproof cases, fast chargers, and power banks.',
    iconName: 'smartphone',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-002',
    name: 'Electronics',
    slug: 'electronics',
    image:
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp',
    description: 'Earbuds, headphones, smartwatches, speakers, and laptops.',
    iconName: 'tv',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-003',
    name: 'Fashion & Clothing',
    slug: 'fashion-clothing',
    image:
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/thumbnail.webp',
    description: 'Sneakers, shirts, handbags, watches, and everyday style.',
    iconName: 'shirt',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-004',
    name: 'Home & Living',
    slug: 'home-living',
    image:
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp',
    description: 'Kitchen appliances, blenders, furniture, and home essentials.',
    iconName: 'home',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-005',
    name: 'Beauty & Care',
    slug: 'beauty-personal-care',
    image:
      'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp',
    description: 'Skincare, fragrances, makeup, and personal grooming tools.',
    iconName: 'sparkles',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-006',
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    image:
      'https://cdn.dummyjson.com/product-images/sports-accessories/football/thumbnail.webp',
    description: 'Footballs, basketballs, bats, and outdoor fitness gear.',
    iconName: 'dumbbell',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-007',
    name: 'Laptops & Tablets',
    slug: 'toys-games',
    image:
      'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp',
    description: 'Ultrabooks, tablets, accessories, and work essentials.',
    iconName: 'gamepad',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-008',
    name: 'Health & Wellness',
    slug: 'health-wellness',
    image:
      'https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp',
    description: 'Body care, self-care, lotions, and daily wellness picks.',
    iconName: 'heart-pulse',
    productCount: 12,
    isActive: true,
  },
  {
    id: 'CAT-009',
    name: 'Kitchen Tools',
    slug: 'tools-hardware',
    image:
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/thumbnail.webp',
    description: 'Cookware, blenders, knives, and smart kitchen gadgets.',
    iconName: 'wrench',
    productCount: 12,
    isActive: true,
  },
]
