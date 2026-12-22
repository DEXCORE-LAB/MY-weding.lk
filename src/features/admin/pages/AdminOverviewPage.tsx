import { Link } from 'react-router'
import { ArrowRight, Inbox } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import { buttonClasses } from '../../../components/ui/buttonStyles'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import ApplicationStatCards from '../components/ApplicationStatCards'
import SubmissionType from '../components/SubmissionType'
import VendorAvatar from '../components/VendorAvatar'
import { useApplicationCounts } from '../hooks/useApplicationCounts'
import { useVendorApplications } from '../hooks/useVendorApplications'
import { formatDate } from '../utils/formatDateTime'

const QUEUE_SIZE = 5

// Admin home. Vendor applications are the only admin data so far
export default function AdminOverviewPage() {
  const applicationCounts = useApplicationCounts()
  const queue = useVendorApplications({ status: 'PENDING', page: 0, size: QUEUE_SIZE })

  let content
  if (queue.isPending) {
    content = <Loader label="Loading applications" centered />
  } else if (queue.isError) {
    content = (
      <ErrorState
        title="Couldn't load applications"
        titleAs="h3"
        error={queue.error}
        onRetry={queue.refetch}
        isRetrying={queue.isFetching}
      />
    )
  } else if (queue.data.content.length === 0) {
    content = (
      <EmptyState
        icon={Inbox}
        titleAs="h3"
        title="No applications waiting"
        description="New vendor applications will show up here."
      />
    )
  } else {
    const total = queue.data.totalElements
    content = (
      <>
        <p className="mt-1 text-body text-fg-secondary">
          {total.toLocaleString('en-LK')} {total === 1 ? 'application' : 'applications'} waiting
          for review, newest first
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {queue.data.content.map((application) => (
            <li
              key={application.id}
              className="flex flex-wrap items-center gap-3 rounded-card-sm bg-subtle p-4"
            >
              <VendorAvatar name={application.businessName} />
              <div className="min-w-0 flex-1">
                <h3 className="text-body font-semibold wrap-anywhere text-fg">
                  {application.businessName}
                </h3>
                <p className="flex flex-wrap items-center gap-x-3 text-small text-fg-secondary">
                  {application.category.name}
                  <SubmissionType application={application} />
                  <time dateTime={application.submittedAt}>
                    {formatDate(application.submittedAt)}
                  </time>
                </p>
              </div>
              <Link
                to={ROUTES.adminVendorApproval(application.id)}
                className={buttonClasses({ variant: 'secondary' })}
              >
                Review<span className="sr-only"> {application.businessName}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <PageContainer className="py-10">
      <h1 className="text-h1 text-fg">Admin overview</h1>

      <div className="mt-6">
        <ApplicationStatCards {...applicationCounts} />
      </div>

      <section
        aria-labelledby="overview-approvals"
        className="mt-6 rounded-card-sm border border-line-subtle bg-surface p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="overview-approvals" className="text-h3 text-fg">
            Vendor approvals
          </h2>
          <Link
            to={ROUTES.ADMIN_VENDOR_APPROVALS}
            className="inline-flex items-center gap-1.5 text-body font-medium text-fg-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
          >
            View all
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {content}
      </section>
    </PageContainer>
  )
}
