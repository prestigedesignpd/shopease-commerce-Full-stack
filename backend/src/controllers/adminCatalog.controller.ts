import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../middleware/error.middleware'
import { catalogService } from '../services/catalog.service'
import { cloudinaryService } from '../services/cloudinary.service'
import { sendSuccess } from '../utils/apiResponse'

export const adminCatalogController = {
  async uploadImage(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, 'Please attach an image file under the "image" field.', 'FILE_REQUIRED')
      }
      const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'shopease/products'
      const uploaded = await cloudinaryService.uploadBuffer(req.file.buffer, folder)
      sendSuccess(res, uploaded, 201, 'Image uploaded.')
    } catch (err) {
      next(err)
    }
  },

  async uploadImages(req: Request, res: Response, next: NextFunction) {
    try {
      const files = (req.files as Express.Multer.File[] | undefined) ?? []
      if (files.length === 0) {
        throw new AppError(400, 'Please attach at least one image under the "images" field.', 'FILE_REQUIRED')
      }
      const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'shopease/products'
      const uploaded = await Promise.all(
        files.map((file) => cloudinaryService.uploadBuffer(file.buffer, folder))
      )
      sendSuccess(res, { images: uploaded }, 201, `${uploaded.length} image(s) uploaded.`)
    } catch (err) {
      next(err)
    }
  },

  async deleteUploadedImage(req: Request, res: Response, next: NextFunction) {
    try {
      const publicId = typeof req.body?.publicId === 'string' ? req.body.publicId.trim() : ''
      if (!publicId) {
        throw new AppError(400, 'publicId is required.', 'PUBLIC_ID_REQUIRED')
      }
      await cloudinaryService.deleteAsset(publicId)
      sendSuccess(res, { deletedPublicId: publicId }, 200, 'Image deleted.')
    } catch (err) {
      next(err)
    }
  },

  async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await catalogService.adminGetProductById(String(req.params.id))
      sendSuccess(res, { product })
    } catch (err) {
      next(err)
    }
  },

  async listProducts(_req: Request, res: Response, next: NextFunction) {
    try {
      const products = await catalogService.adminListProducts()
      sendSuccess(res, { products })
    } catch (err) {
      next(err)
    }
  },

  async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await catalogService.adminCreateProduct(req.body)
      sendSuccess(res, { product }, 201, 'Product created.')
    } catch (err) {
      next(err)
    }
  },

  async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await catalogService.adminUpdateProduct(String(req.params.id), req.body)
      sendSuccess(res, { product }, 200, 'Product updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await catalogService.adminDeleteProduct(String(req.params.id))
      sendSuccess(res, result, 200, 'Product deleted.')
    } catch (err) {
      next(err)
    }
  },

  async listCategories(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await catalogService.listCategories(false)
      sendSuccess(res, { categories })
    } catch (err) {
      next(err)
    }
  },

  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await catalogService.adminCreateCategory(req.body)
      sendSuccess(res, { category }, 201, 'Category created.')
    } catch (err) {
      next(err)
    }
  },

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await catalogService.adminUpdateCategory(String(req.params.id), req.body)
      sendSuccess(res, { category }, 200, 'Category updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await catalogService.adminDeleteCategory(String(req.params.id))
      sendSuccess(res, result, 200, 'Category deleted.')
    } catch (err) {
      next(err)
    }
  },

  async listBrands(_req: Request, res: Response, next: NextFunction) {
    try {
      const brands = await catalogService.listBrands()
      sendSuccess(res, { brands })
    } catch (err) {
      next(err)
    }
  },

  async createBrand(req: Request, res: Response, next: NextFunction) {
    try {
      const brand = await catalogService.adminCreateBrand(req.body)
      sendSuccess(res, { brand }, 201, 'Brand created.')
    } catch (err) {
      next(err)
    }
  },

  async updateBrand(req: Request, res: Response, next: NextFunction) {
    try {
      const brand = await catalogService.adminUpdateBrand(String(req.params.id), req.body)
      sendSuccess(res, { brand }, 200, 'Brand updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteBrand(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await catalogService.adminDeleteBrand(String(req.params.id))
      sendSuccess(res, result, 200, 'Brand deleted.')
    } catch (err) {
      next(err)
    }
  },

  async listAttributes(_req: Request, res: Response, next: NextFunction) {
    try {
      const attributes = await catalogService.listAttributes()
      sendSuccess(res, { attributes })
    } catch (err) {
      next(err)
    }
  },

  async createAttribute(req: Request, res: Response, next: NextFunction) {
    try {
      const attribute = await catalogService.adminCreateAttribute(req.body)
      sendSuccess(res, { attribute }, 201, 'Attribute created.')
    } catch (err) {
      next(err)
    }
  },

  async updateAttribute(req: Request, res: Response, next: NextFunction) {
    try {
      const attribute = await catalogService.adminUpdateAttribute(String(req.params.id), req.body)
      sendSuccess(res, { attribute }, 200, 'Attribute updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteAttribute(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await catalogService.adminDeleteAttribute(String(req.params.id))
      sendSuccess(res, result, 200, 'Attribute deleted.')
    } catch (err) {
      next(err)
    }
  },

  async listBanners(_req: Request, res: Response, next: NextFunction) {
    try {
      const banners = await catalogService.listBanners()
      sendSuccess(res, { banners })
    } catch (err) {
      next(err)
    }
  },

  async createBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = await catalogService.adminCreateBanner(req.body)
      sendSuccess(res, { banner }, 201, 'Banner created.')
    } catch (err) {
      next(err)
    }
  },

  async updateBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = await catalogService.adminUpdateBanner(String(req.params.id), req.body)
      sendSuccess(res, { banner }, 200, 'Banner updated.')
    } catch (err) {
      next(err)
    }
  },

  async deleteBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await catalogService.adminDeleteBanner(String(req.params.id))
      sendSuccess(res, result, 200, 'Banner deleted.')
    } catch (err) {
      next(err)
    }
  },
}
