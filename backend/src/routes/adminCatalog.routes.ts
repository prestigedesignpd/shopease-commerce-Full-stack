import { Router } from 'express'
import { adminCatalogController } from '../controllers/adminCatalog.controller'
import { requireAdminAuth, requireAdminRole } from '../middleware/admin.middleware'
import { imageUpload } from '../middleware/upload.middleware'
import { validateRequest } from '../middleware/validate.middleware'
import {
  createAttributeSchema,
  createBannerSchema,
  createBrandSchema,
  createCategorySchema,
  createProductSchema,
  updateAttributeSchema,
  updateBannerSchema,
  updateBrandSchema,
  updateCategorySchema,
  updateProductSchema,
  uuidParamSchema,
} from '../validators/catalog.validator'

export const adminCatalogRouter = Router()

adminCatalogRouter.use(requireAdminAuth)

// Cloudinary uploads (content / manager / marketing)
adminCatalogRouter.post(
  '/uploads/image',
  requireAdminRole('content', 'manager', 'marketing'),
  imageUpload.single('image'),
  adminCatalogController.uploadImage
)
adminCatalogRouter.post(
  '/uploads/images',
  requireAdminRole('content', 'manager', 'marketing'),
  imageUpload.array('images', 6),
  adminCatalogController.uploadImages
)
adminCatalogRouter.delete(
  '/uploads/image',
  requireAdminRole('content', 'manager', 'marketing'),
  adminCatalogController.deleteUploadedImage
)

// Products
adminCatalogRouter.get('/products', adminCatalogController.listProducts)
adminCatalogRouter.get(
  '/products/:id',
  validateRequest({ params: uuidParamSchema }),
  adminCatalogController.getProductById
)
adminCatalogRouter.post(
  '/products',
  requireAdminRole('content', 'manager'),
  validateRequest({ body: createProductSchema }),
  adminCatalogController.createProduct
)
adminCatalogRouter.patch(
  '/products/:id',
  requireAdminRole('content', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateProductSchema }),
  adminCatalogController.updateProduct
)
adminCatalogRouter.delete(
  '/products/:id',
  requireAdminRole('manager'),
  validateRequest({ params: uuidParamSchema }),
  adminCatalogController.deleteProduct
)

// Categories
adminCatalogRouter.get('/categories', adminCatalogController.listCategories)
adminCatalogRouter.post(
  '/categories',
  requireAdminRole('content', 'manager'),
  validateRequest({ body: createCategorySchema }),
  adminCatalogController.createCategory
)
adminCatalogRouter.patch(
  '/categories/:id',
  requireAdminRole('content', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateCategorySchema }),
  adminCatalogController.updateCategory
)
adminCatalogRouter.delete(
  '/categories/:id',
  requireAdminRole('manager'),
  validateRequest({ params: uuidParamSchema }),
  adminCatalogController.deleteCategory
)

// Brands
adminCatalogRouter.get('/brands', adminCatalogController.listBrands)
adminCatalogRouter.post(
  '/brands',
  requireAdminRole('content', 'manager'),
  validateRequest({ body: createBrandSchema }),
  adminCatalogController.createBrand
)
adminCatalogRouter.patch(
  '/brands/:id',
  requireAdminRole('content', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateBrandSchema }),
  adminCatalogController.updateBrand
)
adminCatalogRouter.delete(
  '/brands/:id',
  requireAdminRole('manager'),
  validateRequest({ params: uuidParamSchema }),
  adminCatalogController.deleteBrand
)

// Attributes
adminCatalogRouter.get('/attributes', adminCatalogController.listAttributes)
adminCatalogRouter.post(
  '/attributes',
  requireAdminRole('content', 'manager'),
  validateRequest({ body: createAttributeSchema }),
  adminCatalogController.createAttribute
)
adminCatalogRouter.patch(
  '/attributes/:id',
  requireAdminRole('content', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateAttributeSchema }),
  adminCatalogController.updateAttribute
)
adminCatalogRouter.delete(
  '/attributes/:id',
  requireAdminRole('manager'),
  validateRequest({ params: uuidParamSchema }),
  adminCatalogController.deleteAttribute
)

// Banners
adminCatalogRouter.get('/banners', adminCatalogController.listBanners)
adminCatalogRouter.post(
  '/banners',
  requireAdminRole('marketing', 'content', 'manager'),
  validateRequest({ body: createBannerSchema }),
  adminCatalogController.createBanner
)
adminCatalogRouter.patch(
  '/banners/:id',
  requireAdminRole('marketing', 'content', 'manager'),
  validateRequest({ params: uuidParamSchema, body: updateBannerSchema }),
  adminCatalogController.updateBanner
)
adminCatalogRouter.delete(
  '/banners/:id',
  requireAdminRole('marketing', 'manager'),
  validateRequest({ params: uuidParamSchema }),
  adminCatalogController.deleteBanner
)
