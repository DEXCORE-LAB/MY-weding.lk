import { useId } from 'react'
import { districtLabel } from '../../../constants/districts'
import { cn } from '../../../utils/cn'
import type { CouplePostVersion } from '../types/coupleGallery'
import { formatWeddingDate } from '../utils/formatWeddingDate'
import PhotoGrid from './PhotoGrid'
import StyleChip from './StyleChip'

type VersionPreviewProps = {
  version: CouplePostVersion
  // Which version this is, e.g. "Public version"
  label: string
  // Photos above the text at every width, for two versions side by side
  stacked?: boolean
  // Each photo opens full size in a new tab
  linkPhotos?: boolean
}

// One version of a post, for the couple and for the admin who reviews it
export default function VersionPreview({
  version,
  label,
  stacked = false,
  linkPhotos = false,
}: VersionPreviewProps) {
  const headingId = useId()
  const { brideName, groomName, weddingDate, district, style, story, photos } = version

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'grid grid-cols-1 gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6',
        !stacked && 'lg:grid-cols-2 lg:items-start',
      )}
    >
      <PhotoGrid
        photoUrls={photos.map((photo) => photo.url)}
        brideName={brideName}
        groomName={groomName}
        linkPhotos={linkPhotos}
      />
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-label text-fg-brand uppercase">{label}</p>
          <h2 id={headingId} className="text-h3 wrap-break-word text-fg">
            {brideName} &amp; {groomName}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-body text-fg-secondary">
              {districtLabel(district)} ·{' '}
              <time dateTime={weddingDate}>{formatWeddingDate(weddingDate)}</time>
            </p>
            <StyleChip style={style} />
          </div>
        </div>
        <p className="text-body-lg wrap-break-word whitespace-pre-line text-fg">{story}</p>
      </div>
    </section>
  )
}
