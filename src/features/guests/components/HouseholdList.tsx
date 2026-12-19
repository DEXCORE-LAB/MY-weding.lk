import { useId, useRef } from 'react'
import { House } from 'lucide-react'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { HOUSEHOLD_TEXTS as TEXTS } from '../constants/householdTexts'
import { useHouseholds } from '../hooks/useHouseholds'
import HouseholdCard from './HouseholdCard'
import HouseholdListSkeleton from './HouseholdListSkeleton'
import ListUpdateError from './ListUpdateError'

// All households, sorted by name (not paged)
export default function HouseholdList() {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const households = useHouseholds()
  const { data } = households

  let list
  if (households.isPending) {
    list = <HouseholdListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title={TEXTS.loadError}
        titleAs="h3"
        error={households.error}
        onRetry={households.refetch}
        isRetrying={households.isFetching}
      />
    )
  } else if (data.length === 0) {
    // No button in here: it would vanish after the first save and lose the focus
    list = (
      <EmptyState
        icon={House}
        title={TEXTS.empty}
        description={TEXTS.emptyDescription}
        titleAs="h3"
      />
    )
  } else {
    list = (
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((household) => (
          <HouseholdCard key={household.id} household={household} />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id={headingId} ref={headingRef} tabIndex={-1} className="text-h3 text-fg outline-none">
          {TEXTS.heading}
        </h2>
        <p className="text-body text-fg-secondary">{TEXTS.intro}</p>
      </div>

      {/* The last refresh failed, so what's on screen can be old */}
      {households.isError && data && (
        <ListUpdateError
          message={TEXTS.updateError}
          failures={households.errorUpdateCount}
          isRetrying={households.isFetching}
          onRetry={households.refetch}
          nextFocusRef={headingRef}
        />
      )}

      {list}
    </section>
  )
}
