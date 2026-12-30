import { mockCategoryService } from './mock/category.mock.service'

export const categoryService = {
  getAll: () => mockCategoryService.getAll(),
  getBySlug: (slug: string) => mockCategoryService.getBySlug(slug),
}
