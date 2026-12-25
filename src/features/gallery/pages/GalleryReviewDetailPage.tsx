import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { formatDateTime } from '../../admin/utils/formatDateTime'
import ReviewActions, { type ReviewOutcome } from '../components/ReviewActions'
import ReviewStatusBadge from '../components/ReviewStatusBadge'
import VersionPreview from '../components/VersionPreview'
import { useGallerySubmission } from '../hooks/useGallerySubmission'
import { reviewListSearch } from '../hooks/useReviewListParams'
import type { GallerySubmission } from '../types/adminGallery'
import type { GalleryVersionStatus } from '../types/coupleGallery'
import { parsePostId } from '../utils/parsePostId'

const NO_LONGER_WAITING = 'This version is no longer waiting for review.'

function getSubmissionLabel(status: GalleryVersionStatus, isEdit: boolean) {
  if (status === 'APPROVED') return 'Approved version'
  if (status === 'REJECTED') return 'Rejected version'
  return isEdit ? 'New version, not public yet' : 'New post, not public yet'
}

function Review({
  data,
  onDone,
}: {
  data: GallerySubmission
  onDone: (outcome: ReviewOutcome) => void
}) {
  const { submission, reviewedAt, published } = data
  const { id, status, brideName, groomName, submittedAt, rejectReason } = submission
  const isWaiting = status === 'PENDING'

  return (
    <>
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-h2 wrap-anywhere text-fg sm:text-h1">
            {brideName} &amp; {groomName}
          </h1>
          <ReviewStatusBadge status={status} />
        </div>
        <p className="text-body-lg text-fg-secondary">
          Submitted <time dateTime={submittedAt}>{formatDateTime(submittedAt)}</time>
          {reviewedAt && (
            <>
              {' '}
              · Reviewed <time dateTime={reviewedAt}>{formatDateTime(reviewedAt)}</time>
            </>
          )}
        </p>
        {rejectReason && (
          <p className="text-body wrap-anywhere whitespace-pre-line text-fg">
            <span className="font-semibold">Reason: </span>
            {rejectReason}
          </p>
        )}
        <p className="text-body text-fg-secondary">
          {isWaiting && published && 'This couple changed a post that is already public. '}
          Click a photo to open it full size in a new tab.
        </p>
      </header>

      {/* An edit: the new version first, next to what is public now */}
      <div className={published ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-2' : undefined}>
        <VersionPreview
          version={submission}
          label={getSubmissionLabel(status, published !== null)}
          stacked={published !== null}
          linkPhotos
        />
        {published && (
          <VersionPreview version={published} label="Public now" stacked linkPhotos />
        )}
      </div>

      {isWaiting && (
        <ReviewActions key={id} submissionId={id} isEdit={published !== null} onDone={onDone} />
      )}
    </>
  )
}

// /admin/gallery/:id (SMW-137). The id is the version's, so the admin always decides on what they see
export default function GalleryReviewDetailPage() {
  const id = parsePostId(useParams().id)
  const navigate = useNavigate()
  const submission = useGallerySubmission(id)

  const handleDone = (outcome: ReviewOutcome) => {
    // replace: Back shouldn't open a version that is already decided
    void navigate(ROUTES.ADMIN_GALLERY, { replace: true })
    if (outcome === 'approved') notify.success('Approved. The post is public now.')
    else if (outcome === 'rejected') notify.success('Rejected. The couple can see your reason.')
    else notify.info(NO_LONGER_WAITING)
  }

  let content
  // Also when an open page loads again and the couple has edited meanwhile
  if (id === undefined || getErrorStatus(submission.error) === 404) {
    content = (
      <EmptyState
        icon={FileQuestion}
        title={NO_LONGER_WAITING}
        description="The couple may have edited or deleted their post, or the link is wrong. An edit shows up in the list as a new one."
        actionSlot={<ButtonLink to={ROUTES.ADMIN_GALLERY}>Open the waiting list</ButtonLink>}
      />
    )
  } else if (submission.data) {
    content = <Review data={submission.data} onDone={handleDone} />
  } else if (submission.isError) {
    content = (
      <ErrorState
        title="Couldn't load this post"
        error={submission.error}
        onRetry={submission.refetch}
        isRetrying={submission.isFetching}
      />
    )
  } else {
    content = <Loader centered size="lg" label="Loading post…" showLabel />
  }

  const status = submission.data?.submission.status ?? 'PENDING'

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <title>Gallery review – Start My Wedding</title>
      <Link
        to={{ pathname: ROUTES.ADMIN_GALLERY, search: reviewListSearch(status) }}
        className="inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to gallery reviews
      </Link>
      {content}
    </PageContainer>
  )
}
