import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { FileQuestion, MousePointerClick } from 'lucide-react'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { districtLabel } from '../../../constants/districts'
import { ROUTES } from '../../../constants/routes'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useOpenProof } from '../hooks/useOpenProof'
import { isApplicationId, useVendorApplication } from '../hooks/useVendorApplication'
import { formatDateTime } from '../utils/formatDateTime'
import ApplicationReviewCard from './ApplicationReviewCard'
import ApplicationStatusBadge from './ApplicationStatusBadge'
import SocialLink from './SocialLink'
import VendorAvatar from './VendorAvatar'
import ViewProofButton from './ViewProofButton'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-fg-secondary">{label}</dt>
      <dd className="min-w-0 text-right font-medium wrap-anywhere text-fg">{children}</dd>
    </div>
  )
}

// Side panel of the list on wide screens. id comes from the URL
export default function ApplicationPanel({ id }: { id: string | undefined }) {
  const application = useVendorApplication(id)
  const { openProof, openingId } = useOpenProof()

  if (id === undefined) {
    return (
      <EmptyState
        icon={MousePointerClick}
        title="No application selected"
        description="Choose Review or View in the list to see the details here."
      />
    )
  }
  if (!isApplicationId(id) || getErrorStatus(application.error) === 404) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Application not found"
        description="It may have been removed, or the link is wrong."
      />
    )
  }
  if (application.isPending) return <Loader label="Loading application" centered />
  if (application.isError) {
    return (
      <ErrorState
        title="Couldn't load this application"
        error={application.error}
        onRetry={application.refetch}
        isRetrying={application.isFetching}
      />
    )
  }

  const { data } = application
  const { vendor } = data

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <VendorAvatar name={vendor.businessName} />
        <div className="min-w-0 flex-1">
          <h2 className="text-h3 wrap-anywhere text-fg">{vendor.businessName}</h2>
          <p className="mt-1 mb-2 text-small text-fg-secondary">
            {vendor.category.name} · {districtLabel(vendor.district) ?? vendor.district}
          </p>
          <ApplicationStatusBadge status={data.status} />
        </div>
      </div>

      <dl className="flex flex-col gap-2 rounded-card-sm bg-subtle p-4 text-small">
        <Fact label="Owner">{vendor.ownerName}</Fact>
        <Fact label="Email">{vendor.email ?? 'Not given'}</Fact>
        <Fact label="Phone">{vendor.phone ?? 'Not given'}</Fact>
        <Fact label="Submitted">
          <time dateTime={data.submittedAt}>{formatDateTime(data.submittedAt)}</time>
        </Fact>
      </dl>

      <section aria-labelledby="panel-proof" className="flex flex-col items-start gap-3 text-body">
        <h3 id="panel-proof" className="text-h4 text-fg">
          Submitted proof
        </h3>
        {data.hasProof ? (
          <ViewProofButton applicationId={data.id} openingId={openingId} onOpen={openProof} />
        ) : (
          <p className="text-fg-secondary">No PDF sent</p>
        )}
        {data.socialLink && (
          <p className="wrap-anywhere">
            <SocialLink href={data.socialLink} />
          </p>
        )}
      </section>

      <ApplicationReviewCard
        key={data.id}
        application={data}
        titleAs="h3"
        className="border-t border-line-subtle pt-5"
      />

      <Link
        to={ROUTES.adminVendorApproval(data.id)}
        className="self-start text-body font-medium text-fg-brand underline underline-offset-4 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        Full details and earlier applications
      </Link>
    </div>
  )
}
