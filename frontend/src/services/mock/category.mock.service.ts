import { mockCategories, type MockCategory } from '../../data/mock/categories.mock'

export const mockCategoryService = {
  getAll(): readonly MockCategory[] {
    return mockCategories.filter((c) => c.isActive)
  },

  getBySlug(slug: string): MockCategory | undefined {
    return mockCategories.find((c) => c.slug === slug)
  },
}
