export interface CloudinaryTransformOptions {
  width?: number
  height?: number
  crop?: 'limit' | 'fill' | 'fit' | 'scale'
  quality?: 'auto' | 'auto:eco' | 'auto:good' | 'auto:best'
}

/**
 * Optimizes a Cloudinary image URL by injecting automatic format (WebP/AVIF),
 * automatic quality compression, and responsive resize directives.
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeCloudinaryUrl(
  url: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url
  }

  const parts: string[] = [
    'f_auto',
    `q_${options.quality ?? 'auto:good'}`,
    'dpr_auto',
  ]
  if (options.width) parts.push(`w_${Math.round(options.width)}`)
  if (options.height) parts.push(`h_${Math.round(options.height)}`)
  if (options.width || options.height) {
    parts.push(`c_${options.crop ?? 'limit'}`)
  }

  const transform = parts.join(',')
  // Avoid duplicating transforms if already present
  return url.replace(/\/image\/upload\/(?:f_auto[^/]*\/)?/, `/image/upload/${transform}/`)
}

/**
 * Generates a responsive `srcSet` string from a single Cloudinary banner/product image
 * so mobile devices automatically download smaller, faster assets.
 */
export function buildCloudinarySrcSet(
  url: string,
  widths: number[] = [480, 768, 1024, 1280, 1600],
  crop: CloudinaryTransformOptions['crop'] = 'limit'
): string | undefined {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return undefined
  }
  return widths
    .map((w) => `${optimizeCloudinaryUrl(url, { width: w, crop })} ${w}w`)
    .join(', ')
}
