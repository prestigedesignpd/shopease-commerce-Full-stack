import { useState } from 'react'
import placeholderImg from '../../assets/images/placeholders/product-placeholder.svg'

interface ImageWithFallbackProps {
  src: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false)

  return (
    <img
      src={hasError || !src ? placeholderImg : src}
      alt={alt}
      loading={loading}
      onError={() => setHasError(true)}
      className={className}
    />
  )
}
