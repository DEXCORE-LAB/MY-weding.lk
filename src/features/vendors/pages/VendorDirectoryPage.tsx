import { useEffect, useRef } from 'react'
import { Gift, SearchX, Store } from 'lucide-react'
import { Link } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { ROUTES } from '../../../constants/routes'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { notify } from '../../../lib/notify'
import FilterSidebar from '../components/FilterSidebar'
import VendorCard from '../components/VendorCard'
import VendorGridSkeleton from '../components/VendorGridSkeleton'
import { vendorGridClasses } from '../components/vendorGridClasses'
import { useCategories } from '../hooks/useCategories'
import { useVendorFilters } from '../hooks/useVendorFilters'
import { useVendors } from '../hooks/useVendors'

const PAGE_SIZE = 12

function resultCount(total: number) {
  return `${total.toLocaleString('en-LK')} ${total === 1 ? 'vendor' : 'vendors'} found`
}

// Shown at /vendors and /couple/vendors; VendorCard picks the right link itself
export default function VendorDirectoryPage() {
  const { filters, draft, apiFilters, page, setFilters, setPage, reset } = useVendorFilters()
  const categories = useCategories()
  const vendors = useVendors({ filters: apiFilters, page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = vendors
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)
  const { inCouple } = useAreaRoutes()

  // Without categories the page still works, the list just shows "All categories".
  // Only toast when the vendors loaded; if both failed the ErrorState says enough
  const categoriesToasted = useRef(false)
  const vendorsLoaded = vendors.isSuccess
  useEffect(() => {
    if (categories.isError && vendorsLoaded && !categoriesToasted.current) {
      categoriesToasted.current = true
      notify.error("Couldn't load vendor categories. The other filters still work.")
    }
  }, [categories.isError, vendorsLoaded])

  // A page past the end (old link, fewer results now): go to the last page instead
  const isPastEnd = data !== undefined && data.totalPages > 0 && page >= data.totalPages
  useEffect(() => {
    if (isPastEnd && !isPlaceholderData) setPage(data.totalPages - 1, { replace: true })
  }, [isPastEnd, isPlaceholderData, data, setPage])

  const changePage = (nextPage: number) => {
    setPage(nextPage)
    // Bring keyboard and screen reader users to the new results too
    resultsHeadingRef.current?.focus({ preventScroll: true })
    resultsHeadingRef.current?.scrollIntoView({ block: 'start' })
  }

  const hasFilters = Object.values(filters).some((v) => v !== undefined)

  // Old results were empty: show the skeleton, not a flash of "no vendors"
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0

  let results
  if (vendors.isPending || isPastEnd || isLoadingFromEmpty) {
    results = <VendorGridSkeleton count={PAGE_SIZE} />
  } else if (vendors.isError || !data) {
    results = (
      <ErrorState
        title="Couldn't load vendors"
        titleAs="h3"
        error={vendors.error}
        onRetry={vendors.refetch}
        isRetrying={vendors.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    results = hasFilters ? (
      <EmptyState
        icon={SearchX}
        title="No vendors match your filters"
        description="Try another category, district or budget."
        titleAs="h3"
        action={{ label: 'Reset filters', onClick: reset }}
      />
    ) : (
      <EmptyState
        icon={Store}
        title="No vendors yet"
        description="Approved vendors will show up here soon."
        titleAs="h3"
      />
    )
  } else {
    results = (
      <>
        <ul className={vendorGridClasses} aria-busy={isPlaceholderData}>
          {data.content.map((vendor) => (
            <li key={vendor.id}>
              <VendorCard vendor={vendor} />
            </li>
          ))}
        </ul>
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="mt-8"
        />
      </>
    )
  }

  return (
    <PageContainer className="@container flex flex-col gap-6 py-8 sm:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-h2 text-fg sm:text-h1">Find your wedding vendors</h1>
        <p className="max-w-2xl text-body-lg text-fg-secondary">
          Browse photographers, halls, caterers, astrologers and more across Sri Lanka. Filter
          by category, district and budget to find the right fit.
        </p>
        {/* TODO(M2): move to the couple sidebar once it exists */}
        {inCouple && (
          <Link
            to={ROUTES.COUPLE_PACKAGES}
            className="inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
          >
            <Gift className="size-4" aria-hidden="true" />
            Your private packages
          </Link>
        )}
      </header>

      <div className="flex flex-col gap-6 lg:@4xl:flex-row lg:@4xl:items-start">
        <FilterSidebar
          value={draft}
          onChange={setFilters}
          onReset={reset}
          categories={categories.data ?? []}
          className="lg:@4xl:w-64 lg:@4xl:shrink-0"
        />

        <section aria-labelledby="vendor-results-heading" className="@container min-w-0 flex-1">
          <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
            {/* Polite live region so the new count is read out after filtering */}
            <div aria-live="polite" aria-atomic="true">
              <h2
                id="vendor-results-heading"
                ref={resultsHeadingRef}
                tabIndex={-1}
                className="scroll-mt-20 text-h4 text-fg outline-none"
              >
                {data && !isPastEnd && !isLoadingFromEmpty
                  ? resultCount(data.totalElements)
                  : 'Vendors'}
              </h2>
            </div>
            {isPlaceholderData && <Loader size="sm" label="Updating results" showLabel />}
          </div>

          {results}
        </section>
      </div>
    </PageContainer>
  )
}
