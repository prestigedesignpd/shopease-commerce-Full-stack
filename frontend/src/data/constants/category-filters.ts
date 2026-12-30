import type { MockProduct } from '../mock/products.mock'

export interface FacetOption {
  value: string
  label: string
  keywords: string[]
}

export interface CategoryFacetGroup {
  id: string
  label: string
  categorySlug: string
  options: FacetOption[]
}

export const categoryFacetGroups: readonly CategoryFacetGroup[] = [
  // --- Phones & Accessories ---
  {
    id: 'phones-subcategories',
    label: 'Subcategories',
    categorySlug: 'phones-accessories',
    options: [
      { value: 'smartphones', label: 'Smartphones', keywords: ['iphone', 'samsung', 'oppo', 'realme', 'vivo'] },
      { value: 'feature-phones', label: 'Feature Phones', keywords: ['feature', 'dual sim'] },
      { value: 'cases-covers', label: 'Cases & Shockproof Covers', keywords: ['case', 'cover', 'magsafe'] },
      { value: 'screen-protectors', label: 'Screen Protectors', keywords: ['glass', 'screen', 'protector'] },
      { value: 'chargers-adapters', label: 'Chargers & Adapters', keywords: ['charger', 'adapter', 'airpower'] },
      { value: 'power-banks', label: 'Power Banks & Battery Packs', keywords: ['battery', 'power bank', 'magsafe'] },
      { value: 'cables', label: 'USB-C & Charging Cables', keywords: ['cable', 'usb'] },
      { value: 'selfie-sticks', label: 'Selfie Sticks & Monopods', keywords: ['selfie', 'monopod', 'tripod'] },
      { value: 'wireless-chargers', label: 'Wireless Charging Pads', keywords: ['wireless', 'airpower', 'pad'] },
      { value: 'phone-stands', label: 'Phone Holders & Mounts', keywords: ['stand', 'mount', 'holder'] },
    ],
  },
  {
    id: 'phones-brand',
    label: 'Brand',
    categorySlug: 'phones-accessories',
    options: [
      { value: 'apple', label: 'Apple / iPhone', keywords: ['iphone', 'apple', 'magsafe', 'airpower'] },
      { value: 'samsung', label: 'Samsung', keywords: ['samsung', 'galaxy'] },
      { value: 'oppo', label: 'Oppo', keywords: ['oppo'] },
      { value: 'realme', label: 'Realme', keywords: ['realme'] },
      { value: 'vivo', label: 'Vivo', keywords: ['vivo'] },
    ],
  },

  // --- Electronics ---
  {
    id: 'electronics-subcategories',
    label: 'Subcategories',
    categorySlug: 'electronics',
    options: [
      { value: 'wireless-earbuds', label: 'Wireless Earbuds', keywords: ['earbud', 'airpods'] },
      { value: 'headphones', label: 'Over-Ear Headphones', keywords: ['headset', 'headphone', 'max'] },
      { value: 'neckband-earphones', label: 'Neckband Earphones', keywords: ['beats', 'earphone', 'flex'] },
      { value: 'smart-speakers', label: 'Smart Speakers & Hubs', keywords: ['speaker', 'echo', 'homepod'] },
      { value: 'smart-watches', label: 'Smart Watches & Trackers', keywords: ['watch', 'tracker'] },
      { value: 'laptops', label: 'Laptops & Ultrabooks', keywords: ['macbook', 'dell', 'xps', 'laptop'] },
      { value: 'tablets', label: 'Tablets & iPads', keywords: ['ipad', 'tab', 'tablet'] },
      { value: 'camera-gear', label: 'Camera Stands & Tripods', keywords: ['tripod', 'pedestal', 'monopod', 'camera'] },
      { value: 'portable-audio', label: 'Portable Bluetooth Audio', keywords: ['portable', 'audio', 'mini'] },
    ],
  },
  {
    id: 'electronics-brand',
    label: 'Brand',
    categorySlug: 'electronics',
    options: [
      { value: 'apple', label: 'Apple', keywords: ['macbook', 'ipad', 'airpods', 'watch', 'homepod'] },
      { value: 'samsung', label: 'Samsung', keywords: ['galaxy', 'tab'] },
      { value: 'amazon', label: 'Amazon', keywords: ['echo'] },
      { value: 'beats', label: 'Beats', keywords: ['beats'] },
      { value: 'dell', label: 'Dell', keywords: ['dell'] },
    ],
  },

  // --- Fashion & Clothing ---
  {
    id: 'fashion-subcategories',
    label: 'Subcategories',
    categorySlug: 'fashion-clothing',
    options: [
      { value: 'sneakers', label: 'Sneakers & Trainers', keywords: ['jordan', 'puma', 'sneaker', 'trainer'] },
      { value: 'slippers-sandals', label: 'Slippers & Sandals', keywords: ['slipper', 'sandal'] },
      { value: 'heels-flats', label: 'Women’s Heels & Flats', keywords: ['heel', 'golden'] },
      { value: 'shirts', label: 'Men’s Shirts & Tops', keywords: ['shirt', 'check'] },
      { value: 'backpacks', label: 'Backpacks & Travel Bags', keywords: ['backpack'] },
      { value: 'handbags', label: 'Women’s Handbags & Totes', keywords: ['handbag', 'tote'] },
      { value: 'mens-watches', label: 'Men’s Wristwatches', keywords: ['brown leather watch', 'watch'] },
      { value: 'womens-watches', label: 'Women’s Wristwatches', keywords: ['gold women watch', 'watch'] },
      { value: 'sunglasses', label: 'Sunglasses & Eyewear', keywords: ['sunglass', 'uv'] },
    ],
  },

  // --- Home & Living ---
  {
    id: 'home-subcategories',
    label: 'Subcategories',
    categorySlug: 'home-living',
    options: [
      { value: 'sofas-seating', label: 'Sofas & Living Seating', keywords: ['sofa'] },
      { value: 'office-chairs', label: 'Office & Conference Chairs', keywords: ['chair', 'executive'] },
      { value: 'tables', label: 'Bedside & Side Tables', keywords: ['table', 'bedside'] },
      { value: 'blenders', label: 'Blenders & Mixers', keywords: ['blender'] },
      { value: 'microwaves', label: 'Microwaves & Ovens', keywords: ['microwave', 'oven'] },
      { value: 'stoves', label: 'Electric Stoves & Hotplates', keywords: ['stove', 'hotplate'] },
      { value: 'cookware', label: 'Pots, Woks & Cookware', keywords: ['wok', 'pot', 'lid'] },
      { value: 'lighting', label: 'Table & Bedside Lamps', keywords: ['lamp', 'ambient'] },
      { value: 'plants-decor', label: 'Plants, Pots & Home Decor', keywords: ['plant', 'pot', 'decor'] },
    ],
  },

  // --- Beauty & Care ---
  {
    id: 'beauty-subcategories',
    label: 'Subcategories',
    categorySlug: 'beauty-personal-care',
    options: [
      { value: 'eye-makeup', label: 'Eyeshadow & Mascara', keywords: ['eyeshadow', 'mascara', 'lash'] },
      { value: 'face-makeup', label: 'Powders & Face Makeup', keywords: ['powder', 'canister'] },
      { value: 'lip-products', label: 'Lipsticks & Glosses', keywords: ['lipstick', 'lip'] },
      { value: 'nail-care', label: 'Nail Polish & Care', keywords: ['nail', 'polish'] },
      { value: 'fragrances', label: 'Perfumes & Fragrances', keywords: ['perfume', 'eau', 'ck one', 'gucci', 'dolce'] },
      { value: 'body-wash', label: 'Body Wash & Cleansers', keywords: ['body wash', 'shea'] },
      { value: 'hand-care', label: 'Hand Soaps & Hygiene', keywords: ['hand soap', 'soap'] },
      { value: 'beauty-lighting', label: 'Ring Lights & Vanity Tools', keywords: ['lamp', 'selfie', 'ring'] },
    ],
  },

  // --- Sports & Outdoors ---
  {
    id: 'sports-subcategories',
    label: 'Subcategories',
    categorySlug: 'sports-outdoors',
    options: [
      { value: 'football', label: 'Football & Soccer', keywords: ['football'] },
      { value: 'basketball', label: 'Basketball & Hoops', keywords: ['basketball', 'rim'] },
      { value: 'american-football', label: 'American Football', keywords: ['american'] },
      { value: 'baseball', label: 'Baseball Bats & Gloves', keywords: ['baseball', 'glove'] },
      { value: 'cricket', label: 'Cricket Bats & Helmets', keywords: ['cricket', 'helmet'] },
      { value: 'golf', label: 'Golf Clubs & Balls', keywords: ['golf'] },
      { value: 'badminton', label: 'Badminton & Shuttlecocks', keywords: ['shuttlecock'] },
    ],
  },

  // --- Laptops & Tablets ---
  {
    id: 'laptops-subcategories',
    label: 'Subcategories',
    categorySlug: 'toys-games',
    options: [
      { value: 'ultrabooks', label: 'Ultrabooks & Business Laptops', keywords: ['macbook', 'dell', 'xps', 'huawei', 'matebook'] },
      { value: 'two-in-one', label: '2-in-1 Convertible Laptops', keywords: ['lenovo', 'yoga'] },
      { value: 'dual-screen', label: 'Creator & Dual-Screen Laptops', keywords: ['asus', 'zenbook'] },
      { value: 'ipads', label: 'iPad & Premium Tablets', keywords: ['ipad', 'tab s8'] },
      { value: 'budget-tablets', label: 'Everyday Media Tablets', keywords: ['tab white', 'galaxy tab'] },
      { value: 'backup-phones', label: 'Smartphones & Secondary Devices', keywords: ['vivo', 'samsung s8', 'oppo', 'realme'] },
    ],
  },
  {
    id: 'laptops-brand',
    label: 'Brand',
    categorySlug: 'toys-games',
    options: [
      { value: 'apple', label: 'Apple', keywords: ['macbook', 'ipad'] },
      { value: 'asus', label: 'Asus', keywords: ['asus', 'zenbook'] },
      { value: 'dell', label: 'Dell', keywords: ['dell', 'xps'] },
      { value: 'huawei', label: 'Huawei', keywords: ['huawei', 'matebook'] },
      { value: 'lenovo', label: 'Lenovo', keywords: ['lenovo', 'yoga'] },
      { value: 'samsung', label: 'Samsung', keywords: ['samsung', 'galaxy'] },
    ],
  },

  // --- Health & Wellness ---
  {
    id: 'health-subcategories',
    label: 'Subcategories',
    categorySlug: 'health-wellness',
    options: [
      { value: 'lotions-moisturizers', label: 'Body Lotions & Moisturizers', keywords: ['vaseline', 'lotion'] },
      { value: 'bath-shower', label: 'Bath & Shower Care', keywords: ['shea', 'wash', 'soap'] },
      { value: 'blue-light-eyewear', label: 'Blue-Light & Anti-Glare Glasses', keywords: ['party', 'classic', 'glass', 'shade'] },
      { value: 'insulated-drinkware', label: 'Water Bottles & Tumblers', keywords: ['cup', 'glass', 'water'] },
      { value: 'meal-prep', label: 'Meal Prep & Lunch Boxes', keywords: ['lunch box', 'meal'] },
      { value: 'aromatherapy', label: 'Body Mists & Relaxation', keywords: ['dior', 'mist', 'swing', 'frame'] },
    ],
  },

  // --- Kitchen Tools ---
  {
    id: 'kitchen-subcategories',
    label: 'Subcategories',
    categorySlug: 'tools-hardware',
    options: [
      { value: 'knives', label: 'Chef Knives & Cutters', keywords: ['knife'] },
      { value: 'chopping-boards', label: 'Chopping Boards', keywords: ['chopping', 'board'] },
      { value: 'pans-skillets', label: 'Frying Pans & Skillets', keywords: ['pan'] },
      { value: 'utensils', label: 'Spatulas, Whisks & Tongs', keywords: ['spatula', 'whisk', 'tongs'] },
      { value: 'baking-tools', label: 'Baking & Rolling Pins', keywords: ['rolling pin', 'pin'] },
      { value: 'prep-gadgets', label: 'Graters, Strainers & Squeezers', keywords: ['grater', 'strainer', 'squeezer', 'citrus'] },
      { value: 'storage-racks', label: 'Spice Racks & Mug Stands', keywords: ['spice', 'mug', 'stand'] },
    ],
  },
]

export function getFacetsForCategories(selectedSlugs: string[]): readonly CategoryFacetGroup[] {
  if (selectedSlugs.length === 0) return []
  return categoryFacetGroups.filter((group) => selectedSlugs.includes(group.categorySlug))
}

export function productMatchesFacet(
  product: MockProduct,
  facetGroup: CategoryFacetGroup,
  selectedValues: string[]
): boolean {
  if (selectedValues.length === 0) return true
  const haystack = `${product.name} ${product.subtitle}`.toLowerCase()
  return selectedValues.some((val) => {
    const option = facetGroup.options.find((o) => o.value === val)
    if (!option) return false
    return option.keywords.some((kw) => haystack.includes(kw))
  })
}
