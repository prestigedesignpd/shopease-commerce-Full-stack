import {
  announcementConfig,
  heroSlides,
  promoCards,
  trustBenefits,
} from '../../data/mock/homepage.mock'

export const mockHomepageService = {
  getAnnouncement() {
    return announcementConfig
  },

  getHeroSlides() {
    return heroSlides
  },

  getBenefits() {
    return trustBenefits
  },

  getPromoCards() {
    return promoCards
  },
}
