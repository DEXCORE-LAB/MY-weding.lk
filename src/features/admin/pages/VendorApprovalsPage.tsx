import { useEffect, useRef } from 'react'
import { Inbox } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import ApplicationPanel from '../components/ApplicationPanel'
import ApplicationStatCards from '../components/ApplicationStatCards'
import ApplicationStatusTabs from '../components/ApplicationStatusTabs'
import ApplicationsTable from '../components/ApplicationsTable'
import ApplicationsTableSkeleton from '../components/ApplicationsTableSkeleton'
import { ROUTES } from '../../../constants/routes'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { APPLICATIONS_PAGE_SIZE } from '../constants/vendorApplications'
import { useApplicationCounts } from '../hooks/useApplicationCounts'
import { applicationListSearch, useApplicationListParams } from '../hooks/useApplicationListParams'
import { useVendorApplications } from '../hooks/useVendorApplications'
import type { ApplicationFilter } from '../types/vendorApplication'

// Same as the 90rem in the page grid: room for the table and the side panel
const PANEL_QUERY = '(min-width: 90rem)'

const CAPTIONS: Record<ApplicationFilter, string> = {
  ALL: 'All applications',
  PENDING: 'Pending applications',
  APPROVED: 'Approved applications',
  REJECTED: 'Rejected applications',
}

const EMPTY: Record<ApplicationFilter, { title: string; description: string }> = {
  ALL: {
    title: 'No applications yet',
    description: 'New vendor applications will show up here.',
  },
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

// Admin list of vendor applications (SMW-105), newest first
export default function VendorApprovalsPage() {
  const { status, page, selectedId, setPage } = useApplicationListParams()
  const applications = useVendorApplications({ status, page, size: APPLICATIONS_PAGE_SIZE })
  const { data, isPlaceholderData } = applications
  const applicationCounts = useApplicationCounts()
  const hasPanel = useMediaQuery(PANEL_QUERY)
  const panelRef = useRef<HTMLElement>(null)
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)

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
  if (applications.isPending || isPastEnd || isLoadingFromEmpty) {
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
          caption={`${CAPTIONS[status]}, page ${data.page + 1} of ${data.totalPages}`}
          busy={isPlaceholderData}
          linkTo={(id) =>
            hasPanel
              ? `${ROUTES.ADMIN_VENDOR_APPROVALS}${applicationListSearch(status, page, id)}`
              : ROUTES.adminVendorApproval(id)
          }
          selectedId={hasPanel ? selectedId : undefined}
          // Moves keyboard and screen reader users to the details
          onSelect={
            hasPanel ? () => panelRef.current?.focus({ preventScroll: true }) : undefined
          }
        />
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="border-t border-line-subtle p-5"
        />
      </>
    )
  }

  return (
    <PageContainer className="py-10">
      <h1 className="text-h1 text-fg">Vendor approvals</h1>

      <div className="mt-6">
        <ApplicationStatCards {...applicationCounts} />
      </div>

      <div className="mt-6 grid items-start gap-6 min-[90rem]:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="applications-heading"
          className="min-w-0 overflow-hidden rounded-card-sm border border-line-subtle bg-surface"
        >
          <div className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2
                id="applications-heading"
                ref={resultsHeadingRef}
                tabIndex={-1}
                className="scroll-mt-20 text-h3 text-fg outline-none md:scroll-mt-4"
              >
                Vendor submissions
              </h2>
              {isPlaceholderData && (
                <Loader size="sm" label="Updating applications" showLabel />
              )}
            </div>
            <ApplicationStatusTabs current={status} counts={applicationCounts.counts} />
          </div>
          {results}
        </section>

        {hasPanel && (
          <section
            ref={panelRef}
            tabIndex={-1}
            aria-label="Application details"
            className="sticky top-4 max-h-[calc(100svh-2rem)] overflow-y-auto rounded-card-sm border border-line-subtle bg-surface p-5 outline-none"
          >
            <ApplicationPanel id={selectedId} />
          </section>
        )}
      </div>
    </PageContainer>
  )
}
