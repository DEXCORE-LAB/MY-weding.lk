import { useEffect, useId, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { PORTFOLIO_PHOTO_LIMIT } from '../constants/portfolioLimits'
import { useDeletePortfolioPhoto } from '../hooks/useDeletePortfolioPhoto'
import { useVendorPortfolio } from '../hooks/useVendorPortfolio'
import type { PortfolioPhoto } from '../types/vendor'
import PortfolioPhotoTile from './PortfolioPhotoTile'
import PortfolioUploadForm from './PortfolioUploadForm'

type PortfolioManagerCardProps = {
  // The logged-in vendor's id (GET /vendor/me)
  vendorId: number
}

const gridClasses = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'

// /vendor/profile (SMW-122): the vendor's own portfolio photos, upload and delete
export default function PortfolioManagerCard({ vendorId }: PortfolioManagerCardProps) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const portfolio = useVendorPortfolio(vendorId)
  const remove = useDeletePortfolioPhoto(vendorId)
  const [deleting, setDeleting] = useState<{ photo: PortfolioPhoto; number: number } | null>(
    null,
  )
  // The photo's Delete button is gone after a delete, so the focus moves to the heading
  const focusHeading = useRef(false)

  // An effect runs after the dialog gives the focus back, so the heading wins
  useEffect(() => {
    if (!focusHeading.current || deleting) return
    focusHeading.current = false
    headingRef.current?.focus()
  }, [deleting])

  const photos = portfolio.data ?? []
  const atLimit = photos.length >= PORTFOLIO_PHOTO_LIMIT

  let content
  if (portfolio.isPending) {
    content = (
      <div>
        <Loader label="Loading your photos" className="sr-only" />
        <div className={gridClasses} aria-hidden="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-card-sm" />
          ))}
        </div>
      </div>
    )
  } else if (portfolio.isError) {
    content = (
      <ErrorState
        title="Couldn't load your photos"
        titleAs="h3"
        error={portfolio.error}
        onRetry={portfolio.refetch}
        isRetrying={portfolio.isFetching}
      />
    )
  } else if (photos.length === 0) {
    content = <p className="text-body text-fg-secondary">{"You haven't added any photos yet."}</p>
  } else {
    content = (
      <ul className={gridClasses}>
        {photos.map((photo, index) => (
          <li key={photo.id} className="flex min-w-0 flex-col gap-2">
            <PortfolioPhotoTile photo={photo} alt={`Portfolio photo ${index + 1}`} />
            <Button
              variant="danger"
              leftIcon={<Trash2 />}
              disabled={remove.isPending}
              onClick={() => setDeleting({ photo, number: index + 1 })}
              className="self-start"
            >
              Delete
              <span className="sr-only"> photo {index + 1}</span>
            </Button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 text-fg focus:outline-none"
        >
          Portfolio
        </h2>
        <p className="text-body text-fg-secondary">
          Photos couples see on your public profile, oldest first.
        </p>
        {portfolio.isSuccess && (
          <p className="text-body text-fg" aria-live="polite">
            {atLimit
              ? `You have ${PORTFOLIO_PHOTO_LIMIT} of ${PORTFOLIO_PHOTO_LIMIT} photos. Delete one to add another.`
              : `${photos.length} of ${PORTFOLIO_PHOTO_LIMIT} photos`}
          </p>
        )}
      </div>

      {content}

      {/* Hidden at 12 (the count says to delete one). Stays while a reload fails, so a
          failed upload keeps its photo and caption */}
      {portfolio.data && !atLimit && <PortfolioUploadForm vendorId={vendorId} />}

      <ConfirmModal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        variant="danger"
        title="Delete this photo?"
        message={`Photo ${deleting?.number ?? ''} will be removed from your public profile for good. This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleting) return
          await remove.mutateAsync(deleting.photo.id)
          focusHeading.current = true
        }}
      />
    </section>
  )
}
