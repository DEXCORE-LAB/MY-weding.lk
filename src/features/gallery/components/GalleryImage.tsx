import { useState } from 'react'
import { Image } from 'lucide-react'
import { cn } from '../../../utils/cn'

type GalleryImageProps = {
  src: string
  alt: string
  className?: string
}

// Photo, or a neutral block when the URL is empty or fails to load.
// className is for size, ratio and corners
export default function GalleryImage({ src, alt, className }: GalleryImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className={cn('bg-subtle object-cover', className)}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center justify-center bg-subtle text-fg-tertiary', className)}
    >
      <Image className="size-8" />
    </div>
  )
}
