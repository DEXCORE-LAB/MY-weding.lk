import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import ApplicationDetails from '../components/ApplicationDetails'
import ApplicationStatusBadge from '../components/ApplicationStatusBadge'
import PreviousApplications from '../components/PreviousApplications'
import ReviewResult from '../components/ReviewResult'
import { applicationListSearch } from '../hooks/useApplicationListParams'
import { useOpenProof } from '../hooks/useOpenProof'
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
        <Card title="Review" id="review-heading">
          {data.status === 'PENDING' ? (
            // TODO(M1): approve + reject (SMW-105 step 5)
            <p className="text-body text-fg-secondary">This application is waiting for a review.</p>
          ) : (
            <ReviewResult application={data} />
          )}
        </Card>
      </div>
    </PageContainer>
  )
}
