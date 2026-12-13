import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, FileQuestion, X } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import ApplicationDetails from '../components/ApplicationDetails'
import ApplicationStatusBadge from '../components/ApplicationStatusBadge'
import ApproveApplicationButton from '../components/ApproveApplicationButton'
import PreviousApplications from '../components/PreviousApplications'
import RejectApplicationForm from '../components/RejectApplicationForm'
import ReviewResult from '../components/ReviewResult'
import { applicationListSearch } from '../hooks/useApplicationListParams'
import { useOpenProof } from '../hooks/useOpenProof'
import { useReviewApplication, type ReviewProblem } from '../hooks/useReviewApplication'
import { isApplicationId, useVendorApplication } from '../hooks/useVendorApplication'
import type { VendorApplicationStatus } from '../types/vendorApplication'
import { formatDateTime } from '../utils/formatDateTime'

const cardClasses = 'rounded-card-sm border border-line-subtle bg-surface p-6'

function BackLink({ status }: { status?: VendorApplicationStatus }) {
  return (
    <Link
      to={`${ROUTES.ADMIN_VENDOR_APPROVALS}${status ? applicationListSearch(status) : ''}`}
      className="inline-flex items-center gap-1.5 text-body font-medium text-fg-brand underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      All applications
    </Link>
  )
}

type Notice = {
  // The application it belongs to, so it doesn't follow the admin to another one
  id: string
  variant: 'success' | 'info' | 'error'
  text: string
}

const PROBLEM_TEXT: Record<Exclude<ReviewProblem, 'not-found'>, Omit<Notice, 'id'>> = {
  'already-reviewed': {
    variant: 'info',
    text: 'Another admin already reviewed this application. The result is shown below.',
  },
  'status-conflict': {
    variant: 'error',
    text: "This vendor's account isn't waiting for a review, so nothing was changed. Ask a developer to check the account.",
  },
}

function Card({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={cardClasses}>
      <h2 id={id} className="mb-4 text-h3 text-fg">
        {title}
      </h2>
      {children}
    </section>
  )
}

// One vendor application for an admin to review (SMW-105)
export default function VendorApplicationDetailPage() {
  const { id } = useParams()
  const validId = isApplicationId(id)
  const application = useVendorApplication(id)
  const { openProof, openingId } = useOpenProof()
  const { approve, reject, reload } = useReviewApplication(Number(id))
  const [notice, setNotice] = useState<Notice | null>(null)
  // Id of the application whose reject form is open
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null)

  // After a decision the buttons are gone, so keep focus in the Review card
  const focusReview = () => reviewHeadingRef.current?.focus()
  useEffect(() => {
    if (notice) reviewHeadingRef.current?.focus()
  }, [notice])

  const showNotice = (next: Omit<Notice, 'id'>) => setNotice({ ...next, id: id ?? '' })

  const handleProblem = async (problem: ReviewProblem) => {
    setRejectingId(null)
    // Show what really happened; a 404 turns the page into "not found"
    await reload()
    if (problem !== 'not-found') showNotice(PROBLEM_TEXT[problem])
  }

  const notFound = !validId || getErrorStatus(application.error) === 404
  if (notFound) {
    return (
      <PageContainer className="py-10">
        <h1 className="sr-only">Vendor application</h1>
        <BackLink />
        <EmptyState
          icon={FileQuestion}
          title="Application not found"
          description="It may have been removed, or the link is wrong."
          actionSlot={<ButtonLink to={ROUTES.ADMIN_VENDOR_APPROVALS}>Back to applications</ButtonLink>}
        />
      </PageContainer>
    )
  }

  if (application.isPending) {
    return (
      <PageContainer className="py-10">
        <Loader label="Loading application" centered />
      </PageContainer>
    )
  }

  if (application.isError) {
    return (
      <PageContainer className="py-10">
        <h1 className="sr-only">Vendor application</h1>
        <BackLink />
        <ErrorState
          title="Couldn't load this application"
          error={application.error}
          onRetry={application.refetch}
          isRetrying={application.isFetching}
        />
      </PageContainer>
    )
  }

  const data = application.data
  const currentNotice = notice?.id === id ? notice : null
  const isRejecting = rejectingId === id && data.status === 'PENDING'

  return (
    <PageContainer className="py-10">
      <BackLink status={data.status} />

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-h1 break-words text-fg">{data.vendor.businessName}</h1>
        <ApplicationStatusBadge status={data.status} />
      </div>
      <p className="mt-2 text-body-lg text-fg-secondary">
        Submitted <time dateTime={data.submittedAt}>{formatDateTime(data.submittedAt)}</time>
      </p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card title="Business details" id="details-heading">
            <ApplicationDetails
              application={data}
              openingId={openingId}
              onOpenProof={openProof}
            />
          </Card>
          <Card title="Earlier applications" id="previous-heading">
            <PreviousApplications
              applications={data.previousApplications}
              openingId={openingId}
              onOpenProof={openProof}
            />
          </Card>
        </div>

        {/* Right column on desktop, after the details on mobile */}
        <section aria-labelledby="review-heading" className={cardClasses}>
          <h2
            id="review-heading"
            ref={reviewHeadingRef}
            tabIndex={-1}
            className="mb-4 text-h3 text-fg outline-none"
          >
            Review
          </h2>
          <div className="flex flex-col gap-4">
            {currentNotice && (
              <FormAlert variant={currentNotice.variant}>{currentNotice.text}</FormAlert>
            )}
            {data.status !== 'PENDING' ? (
              <ReviewResult application={data} />
            ) : isRejecting ? (
              <RejectApplicationForm
                reject={reject}
                onRejected={() =>
                  showNotice({
                    variant: 'success',
                    text: "Application rejected. We'll email the vendor your reasons and note.",
                  })
                }
                onProblem={handleProblem}
                onCancel={() => {
                  setRejectingId(null)
                  focusReview()
                }}
              />
            ) : (
              <>
                <p className="text-body text-fg-secondary">
                  Check the details and proof, then approve or reject.
                </p>
                <div className="flex flex-col gap-2">
                  <ApproveApplicationButton
                    businessName={data.vendor.businessName}
                    hasProof={data.hasProof}
                    approve={approve}
                    onApproved={() =>
                      showNotice({
                        variant: 'success',
                        text: "Application approved. We'll email the vendor.",
                      })
                    }
                    onProblem={handleProblem}
                  />
                  <Button
                    variant="danger"
                    leftIcon={<X />}
                    fullWidth
                    onClick={() => {
                      setNotice(null)
                      setRejectingId(id ?? null)
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </PageContainer>
  )
}
