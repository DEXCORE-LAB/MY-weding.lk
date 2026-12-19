import { useEffect, useId, type RefObject } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ListFilter, Users } from 'lucide-react'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { parseSide } from '../constants/guestFilters'
import { GUEST_SIDES, SIDE_LABELS } from '../constants/guestOptions'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { guestKeys } from '../hooks/guestKeys'
import { useGuestFilters } from '../hooks/useGuestFilters'
import { useGuests } from '../hooks/useGuests'
import { useHouseholds } from '../hooks/useHouseholds'
import GuestFilterChips from './GuestFilterChips'
import GuestListSkeleton from './GuestListSkeleton'
import GuestRow from './GuestRow'
import GuestSearch from './GuestSearch'
import ListUpdateError from './ListUpdateError'

const ALL = 'all'

const SIDE_OPTIONS = [
  { value: ALL, label: TEXTS.allSides },
  ...GUEST_SIDES.map((side) => ({ value: side.toLowerCase(), label: SIDE_LABELS[side] })),
]

type GuestListProps = {
  // From the page, so a household's "Show guests" can move the focus here
  headingRef: RefObject<HTMLHeadingElement | null>
}

// One page of guests with search, reply chips and side / household filters
export default function GuestList({ headingRef }: GuestListProps) {
  const headingId = useId()
  const queryClient = useQueryClient()
  const { params, filter, hasFilters, setSearch, setFilter, setSide, setHousehold, setPage, clearAll } =
    useGuestFilters()
  const guests = useGuests(params)
  const { data, isPlaceholderData } = guests
  // Shared cache with the households section: no extra request
  const households = useHouseholds()

  // The chosen household was deleted somewhere else: back to all of them
  const householdGone = params.householdId !== null && getErrorStatus(guests.error) === 404
  useEffect(() => {
    if (!householdGone) return
    notify.error(TEXTS.householdGone)
    setHousehold(null, { replace: true })
    void queryClient.invalidateQueries({ queryKey: guestKeys.households() })
  }, [householdGone, setHousehold, queryClient])

  // A page past the end (old link, fewer guests now): go to the last page instead
  const isPastEnd = data !== undefined && data.totalPages > 0 && params.page >= data.totalPages
  useEffect(() => {
    if (isPastEnd && !isPlaceholderData) setPage(data.totalPages - 1, { replace: true })
  }, [isPastEnd, isPlaceholderData, data, setPage])

  const changePage = (next: number) => {
    setPage(next)
    // Brings keyboard and screen reader users to the new rows too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  const showAll = () => {
    clearAll()
    // The button is about to disappear
    headingRef.current?.focus({ preventScroll: true })
  }

  // The old list was empty: show the skeleton, not a flash of "No guests"
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0
  const isLoading = guests.isPending || householdGone || isPastEnd || isLoadingFromEmpty

  // The last refresh failed, so what's on screen can be old
  const isOutOfDate = guests.isError && data !== undefined && !isLoading

  const householdOptions = [
    { value: ALL, label: TEXTS.allHouseholds },
    ...(households.data ?? []).map((h) => ({ value: String(h.id), label: h.name })),
  ]
  // Not in the list yet (still loading): show "All" instead of an empty box
  const householdValue = households.data?.some((h) => h.id === params.householdId)
    ? String(params.householdId)
    : ALL

  let list
  if (isLoading) {
    list = <GuestListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title={TEXTS.loadError}
        titleAs="h3"
        error={guests.error}
        onRetry={guests.refetch}
        isRetrying={guests.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    list = hasFilters ? (
      <EmptyState
        icon={ListFilter}
        title={TEXTS.emptyFiltered}
        description={TEXTS.emptyFilteredDescription}
        titleAs="h3"
        action={{ label: TEXTS.showAll, onClick: showAll }}
      />
    ) : (
      <EmptyState
        icon={Users}
        title={TEXTS.empty}
        description={
          households.data?.length === 0 ? TEXTS.emptyNoHouseholds : TEXTS.emptyDescription
        }
        titleAs="h3"
      />
    )
  } else {
    list = (
      <>
        <ul className="flex flex-col gap-3" aria-busy={isPlaceholderData}>
          {data.content.map((guest) => (
            <GuestRow key={guest.id} guest={guest} />
          ))}
        </ul>
        <Pagination page={data.page} totalPages={data.totalPages} onPageChange={changePage} />
      </>
    )
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-6 text-h3 text-fg outline-none"
        >
          {TEXTS.heading}
        </h2>
        <p className="text-body text-fg-secondary">{TEXTS.intro}</p>
      </div>

      <div className="flex flex-col gap-4">
        <GuestSearch value={params.search} onSearch={setSearch} />
        <GuestFilterChips value={filter} onChange={setFilter} />
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label={TEXTS.sideLabel}>
            <Select
              value={params.side?.toLowerCase() ?? ALL}
              onChange={(event) => setSide(parseSide(event.target.value))}
              options={SIDE_OPTIONS}
            />
          </FormField>
          <FormField label={TEXTS.householdLabel}>
            <Select
              value={householdValue}
              onChange={(event) => {
                const { value } = event.target
                setHousehold(value === ALL ? null : Number(value))
              }}
              options={householdOptions}
            />
          </FormField>
        </div>
      </div>

      <div className="flex min-h-5 items-center gap-3">
        {isPlaceholderData && !isLoading && <Loader size="sm" label={TEXTS.updating} showLabel />}
        {/* Always there, so a new count is read out */}
        <p aria-live="polite" className="text-body text-fg-secondary">
          {data && !isLoading && TEXTS.count(data.totalElements)}
        </p>
      </div>

      {isOutOfDate && (
        <ListUpdateError
          message={TEXTS.updateError}
          failures={guests.errorUpdateCount}
          isRetrying={guests.isFetching}
          onRetry={guests.refetch}
          nextFocusRef={headingRef}
        />
      )}

      {list}
    </section>
  )
}
