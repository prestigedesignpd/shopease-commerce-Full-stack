import { mockHomepageService } from './mock/homepage.mock.service'

export const homepageService = {
  getAnnouncement: () => mockHomepageService.getAnnouncement(),
  getHeroSlides: () => mockHomepageService.getHeroSlides(),
  getBenefits: () => mockHomepageService.getBenefits(),
  getPromoCards: () => mockHomepageService.getPromoCards(),
}
