import logoIcon from './logo.png'
import logoLight from './images/logo/shopease-logo-light.svg'
import logoDark from './images/logo/shopease-logo-dark.svg'

import heroGadgetsComposition from './images/banners/hero-gadgets-composition.jpg'

import promoNewArrivalsSneakers from './images/promotions/promo-new-arrivals-sneakers.jpg'
import promoBestSellersHeadphones from './images/promotions/promo-best-sellers-headphones.jpg'
import promoTodaysDealsCart from './images/promotions/promo-todays-deals-cart.jpg'

import wirelessEarbudsBlack from './images/products/gadgets/wireless-earbuds-black.jpg'
import wirelessEarbudsWhite from './images/products/gadgets/wireless-earbuds-white.svg'
import smartWatchBlack from './images/products/electronics/smart-watch-black.jpg'
import bluetoothSpeaker from './images/products/electronics/bluetooth-speaker.svg'
import phoneCaseShockproof from './images/products/phone-accessories/phone-case-shockproof.jpg'
import smartphonePurple from './images/products/phone-accessories/smartphone-purple.svg'
import ledRingLight from './images/products/beauty/led-ring-light.svg'
import hairTrimmerRechargeable from './images/products/beauty/hair-trimmer-rechargeable.jpg'
import airFryerDigital from './images/products/home-kitchen/air-fryer.svg'
import blender2L from './images/products/home-kitchen/blender-2l.svg'
import travelBackpackBlack from './images/products/fashion/travel-backpack-black.jpg'
import mensSlippers from './images/products/fashion/mens-slippers.svg'

import catFashionTshirt from './images/categories/fashion-tshirt.svg'
import catHomeLiving from './images/categories/home-living.svg'
import catBeautyCare from './images/categories/beauty-care.svg'
import catSportsOutdoors from './images/categories/sports-outdoors.svg'
import catToysGames from './images/categories/toys-games.svg'
import catHealthWellness from './images/categories/health-wellness.svg'
import catToolsHardware from './images/categories/tools-hardware.svg'

import productPlaceholder from './images/placeholders/product-placeholder.svg'

import paymentVisa from './images/payments/visa-10.svg'
import paymentMastercard from './images/payments/mastercard-modern-design-.svg'
import paymentPaystack from './images/payments/paystack-2.svg'
import paymentStripe from './images/payments/stripe-4.svg'

export const brandAssets = {
  logoIcon,
  logoLight,
  logoDark,
  productPlaceholder,
} as const

export const bannerAssets = {
  heroGadgetsComposition,
} as const

export const promoAssets = {
  promoNewArrivalsSneakers,
  promoBestSellersHeadphones,
  promoTodaysDealsCart,
} as const

export const productAssets = {
  wirelessEarbudsBlack,
  wirelessEarbudsWhite,
  smartWatchBlack,
  bluetoothSpeaker,
  phoneCaseShockproof,
  smartphonePurple,
  ledRingLight,
  hairTrimmerRechargeable,
  airFryerDigital,
  blender2L,
  travelBackpackBlack,
  mensSlippers,
} as const

export const categoryAssets = {
  phonesAccessories: smartphonePurple,
  electronics: promoBestSellersHeadphones,
  fashionClothing: catFashionTshirt,
  homeLiving: catHomeLiving,
  beautyPersonalCare: catBeautyCare,
  sportsOutdoors: catSportsOutdoors,
  toysGames: catToysGames,
  healthWellness: catHealthWellness,
  toolsHardware: catToolsHardware,
} as const

export const paymentAssets = {
  visa: paymentVisa,
  mastercard: paymentMastercard,
  paystack: paymentPaystack,
  stripe: paymentStripe,
} as const
