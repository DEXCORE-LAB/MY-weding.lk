import { Link, useLocation } from 'react-router'
import { districtLabel } from '../../../constants/districts'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import type { GalleryPostSummary } from '../types/gallery'
import { formatWeddingDate } from '../utils/formatWeddingDate'
import { galleryLinkState } from '../utils/galleryLinkState'
import GalleryImage from './GalleryImage'
import StyleChip from './StyleChip'

type GalleryCardProps = {
  post: GalleryPostSummary
}

export default function GalleryCard({ post }: GalleryCardProps) {
  const links = useAreaRoutes()
  const { search } = useLocation()
  const { id, brideName, groomName, weddingDate, district, style, coverUrl } = post

  return (
    <Link
      to={links.galleryPost(id)}
      // The list's current page, for the post's back link
      state={galleryLinkState(search)}
      className="flex h-full flex-col gap-3 rounded-card border border-line-default bg-surface p-3 shadow-card transition hover:border-line-strong hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary dark:shadow-none"
    >
      <GalleryImage
        src={coverUrl}
        alt={`Wedding photo of ${brideName} and ${groomName}`}
        className="aspect-4/3 w-full rounded-card-sm"
      />
      <div className="flex items-center justify-between gap-3 px-1 pb-1">
        <div className="min-w-0">
          <h2 className="text-h4 wrap-break-word text-fg">
            {brideName} &amp; {groomName}
          </h2>
          <p className="mt-1 text-body text-fg-secondary">
            {districtLabel(district)} ·{' '}
            <time dateTime={weddingDate}>{formatWeddingDate(weddingDate)}</time>
          </p>
        </div>
        <StyleChip style={style} />
      </div>
    </Link>
  )
}
