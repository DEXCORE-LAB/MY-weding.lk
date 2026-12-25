import ButtonLink from '../../../components/ui/ButtonLink'
import { districtLabel } from '../../../constants/districts'
import { ROUTES } from '../../../constants/routes'
import { formatDateTime } from '../../admin/utils/formatDateTime'
import type { GallerySubmissionSummary } from '../types/adminGallery'
import { formatWeddingDate } from '../utils/formatWeddingDate'
import { weddingStyleLabels } from '../utils/weddingStyleLabels'
import GalleryImage from './GalleryImage'
import ReviewStatusBadge from './ReviewStatusBadge'

type GalleryReviewListProps = {
  submissions: GallerySubmissionSummary[]
  busy?: boolean
}

export default function GalleryReviewList({ submissions, busy = false }: GalleryReviewListProps) {
  return (
    <ul aria-busy={busy} className="divide-y divide-line-subtle border-t border-line-subtle">
      {submissions.map(
        ({ id, status, brideName, groomName, weddingDate, district, style, coverUrl, submittedAt }) => (
          // Phone: the button goes under the text
          <li key={id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              <GalleryImage
                src={coverUrl}
                alt=""
                className="size-20 shrink-0 rounded-card-sm sm:size-24"
              />
              <div className="flex min-w-0 flex-col items-start gap-1">
                <h3 className="text-h4 wrap-anywhere text-fg">
                  {brideName} &amp; {groomName}
                </h3>
                <p className="text-body text-fg-secondary">
                  {districtLabel(district)} ·{' '}
                  <time dateTime={weddingDate}>{formatWeddingDate(weddingDate)}</time> ·{' '}
                  {weddingStyleLabels[style]}
                </p>
                <p className="mb-1 text-small text-fg-secondary">
                  Submitted <time dateTime={submittedAt}>{formatDateTime(submittedAt)}</time>
                </p>
                <ReviewStatusBadge status={status} />
              </div>
            </div>
            <ButtonLink to={ROUTES.adminGalleryReview(id)} variant="secondary" className="shrink-0">
              {status === 'PENDING' ? 'Review' : 'View'}
              <span className="sr-only">
                {' '}
                {brideName} and {groomName}
              </span>
            </ButtonLink>
          </li>
        ),
      )}
    </ul>
  )
}
