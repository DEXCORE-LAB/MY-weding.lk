import { useEffect, useRef } from 'react'
import { Inbox } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import ApplicationStatusTabs from '../components/ApplicationStatusTabs'
import ApplicationsTable from '../components/ApplicationsTable'
import ApplicationsTableSkeleton from '../components/ApplicationsTableSkeleton'
import { APPLICATIONS_PAGE_SIZE } from '../constants/vendorApplications'
import { useApplicationListParams } from '../hooks/useApplicationListParams'
import { useVendorApplications } from '../hooks/useVendorApplications'
import type { VendorApplicationStatus } from '../types/vendorApplication'

const HEADINGS: Record<VendorApplicationStatus, string> = {
  PENDING: 'Pending applications',
  APPROVED: 'Approved applications',
  REJECTED: 'Rejected applications',
}

const EMPTY: Record<VendorApplicationStatus, { title: string; description: string }> = {
  PENDING: {
    title: 'No applications waiting',
    description: 'New vendor applications will show up here.',
  },
  APPROVED: {
    title: 'No approved applications yet',
    description: 'Applications you approve will show up here.',
  },
  REJECTED: {
    title: 'No rejected applications',
    description: 'Applications you reject will show up here.',
  },
}

// "1 application" / "12 applications"
function countText(total: number) {
  return `${total.toLocaleString('en-LK')} ${total === 1 ? 'application' : 'applications'}`
}

// Admin list of vendor applications (SMW-105), newest first
export default function VendorApprovalsPage() {
  const { status, page, setPage } = useApplicationListParams()
  const applications = useVendorApplications({ status, page, size: APPLICATIONS_PAGE_SIZE })
  const { data, isPlaceholderData } = applications
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)

  // Data from the previous tab doesn't belong under this tab's heading
  const isOtherTab = isPlaceholderData && data?.content[0]?.status !== status
  // A page past the end (old link, applications reviewed since): go to the last page
  const isPastEnd = data !== undefined && data.totalPages > 0 && page >= data.totalPages
  useEffect(() => {
    if (isPastEnd && !isPlaceholderData) setPage(data.totalPages - 1, { replace: true })
  }, [isPastEnd, isPlaceholderData, data, setPage])

  const changePage = (nextPage: number) => {
    setPage(nextPage)
    // Bring keyboard and screen reader users to the new rows too
    resultsHeadingRef.current?.focus({ preventScroll: true })
    resultsHeadingRef.current?.scrollIntoView({ block: 'start' })
  }

  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0

  let results
  if (applications.isPending || isPastEnd || isOtherTab || isLoadingFromEmpty) {
    results = <ApplicationsTableSkeleton />
  } else if (applications.isError || !data) {
    results = (
      <ErrorState
        title="Couldn't load applications"
        titleAs="h3"
        error={applications.error}
        onRetry={applications.refetch}
        isRetrying={applications.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    results = <EmptyState icon={Inbox} titleAs="h3" {...EMPTY[status]} />
  } else {
    results = (
      <>
        <ApplicationsTable
          applications={data.content}
          caption={`${HEADINGS[status]}, page ${data.page + 1} of ${data.totalPages}`}
          busy={isPlaceholderData}
        />
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="mt-6"
        />
      </>
    )
  }

  const showCount = data !== undefined && !isOtherTab && !applications.isError

  return (
    <PageContainer className="py-10">
      <h1 className="text-h1 text-fg">Vendor applications</h1>
      <p className="mt-2 text-body-lg text-fg-secondary">
        Check each new vendor&apos;s details and proof before they&apos;re listed.
      </p>

      <div className="mt-8">
        <ApplicationStatusTabs current={status} />
      </div>

      <section aria-labelledby="applications-heading" className="mt-6">
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2
            id="applications-heading"
            ref={resultsHeadingRef}
            tabIndex={-1}
            className="scroll-mt-4 text-h3 text-fg outline-none"
          >
            {HEADINGS[status]}
          </h2>
          {showCount && (
            <p className="text-body text-fg-secondary">{countText(data.totalElements)}</p>
          )}
          {isPlaceholderData && !isOtherTab && (
            <Loader size="sm" label="Updating applications" showLabel />
          )}
        </div>
        {results}
      </section>
    </PageContainer>
  )
}
