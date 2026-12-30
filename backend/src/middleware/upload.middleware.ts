import multer from 'multer'
import { AppError } from './error.middleware'

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max per image
    files: 6,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError(400, 'Only JPEG, PNG, WebP, and GIF images are allowed.', 'INVALID_FILE_TYPE'))
      return
    }
    cb(null, true)
  },
})
