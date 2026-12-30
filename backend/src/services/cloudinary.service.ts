import { cloudinary } from '../config/cloudinary'
import { env } from '../config/environment'
import { AppError } from '../middleware/error.middleware'

export interface UploadedImageResult {
  url: string
  publicId: string
  width: number
  height: number
  format: string
  bytes: number
}

function getUploadPresetForFolder(folder: string): Record<string, unknown> {
  if (folder.includes('banners')) {
    return {
      transformation: [
        { width: 1600, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' },
      ],
    }
  }
  if (folder.includes('avatars')) {
    return {
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto:good', fetch_format: 'auto' },
      ],
    }
  }
  if (folder.includes('categories') || folder.includes('brands')) {
    return {
      transformation: [
        { width: 600, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' },
      ],
    }
  }
  // Default: products
  return {
    transformation: [
      { width: 1200, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' },
    ],
  }
}

export function buildOptimizedDeliveryUrl(secureUrl: string): string {
  if (!secureUrl.includes('/image/upload/')) return secureUrl
  if (secureUrl.includes('/f_auto') || secureUrl.includes('/q_auto')) return secureUrl
  return secureUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto/')
}

export const cloudinaryService = {
  uploadBuffer(buffer: Buffer, folder = 'shopease/products'): Promise<UploadedImageResult> {
    if (!env.isCloudinaryConfigured) {
      return Promise.reject(
        new AppError(
          503,
          'Cloudinary is not configured. Set CLOUDINARY_* variables in backend/.env.',
          'CLOUDINARY_NOT_CONFIGURED'
        )
      )
    }

    const preset = getUploadPresetForFolder(folder)

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          unique_filename: true,
          use_filename: false,
          ...preset,
        },
        (error, result) => {
          if (error || !result) {
            reject(new AppError(502, 'Image upload to Cloudinary failed.', 'UPLOAD_FAILED'))
            return
          }
          resolve({
            url: buildOptimizedDeliveryUrl(result.secure_url),
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
            bytes: result.bytes,
          })
        }
      )
      stream.end(buffer)
    })
  },

  async deleteAsset(publicId: string): Promise<void> {
    if (!env.isCloudinaryConfigured || !publicId) return
    await cloudinary.uploader.destroy(publicId)
  },
}
