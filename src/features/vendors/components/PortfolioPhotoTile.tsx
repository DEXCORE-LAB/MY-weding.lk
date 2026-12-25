import { useState } from 'react'
import { Image } from 'lucide-react'
import type { PortfolioPhoto } from '../types/vendor'

type PortfolioPhotoTileProps = {
  photo: PortfolioPhoto
  alt: string
}

const tileClasses = 'aspect-square w-full overflow-hidden rounded-card-sm'

// Photo + caption. A photo that fails to load (e.g. an expired link) shows a placeholder;
// a new url after the list reloads tries again
export default function PortfolioPhotoTile({ photo, alt }: PortfolioPhotoTileProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      {photo.url !== failedUrl ? (
        <img
          src={photo.url}
          alt={alt}
          loading="lazy"
          onError={() => setFailedUrl(photo.url)}
          className={`${tileClasses} bg-subtle object-cover`}
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (not available)`}
          className={`${tileClasses} flex items-center justify-center border border-line-subtle bg-subtle`}
        >
          <Image className="size-6 text-fg-tertiary" aria-hidden="true" />
        </div>
      )}
      {photo.caption && (
        <figcaption className="text-small break-words text-fg-secondary">
          {photo.caption}
        </figcaption>
      )}
    </figure>
  )
}
