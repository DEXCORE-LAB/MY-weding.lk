import type { RefObject } from 'react'
import type { GuestSummary } from '../types/guest'
import { GUEST_TEXTS } from '../constants/guestTexts'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import StatCard from '../../../components/ui/StatCard'

type GuestStatCardsProps = {
  data?: GuestSummary
  isError: boolean
  failures: number
  isFetching: boolean
  refetch: () => unknown
  // Gets the focus when the notice goes away while "Try again" has it
  nextFocusRef: RefObject<HTMLElement | null>
}

const number = (value: number | undefined) => value?.toLocaleString('en-LK')

// TODO(M4): "Households replied" card once the summary has householdsResponded (backend step 3)
export default function GuestStatCards({
  data,
  isError,
  failures,
  isFetching,
  refetch,
  nextFocusRef,
}: GuestStatCardsProps) {
  const error = (
    <ListUpdateError
      message={GUEST_TEXTS.summaryError}
      failures={failures}
      isRetrying={isFetching}
      onRetry={refetch}
      nextFocusRef={nextFocusRef}
    />
  )

  // Nothing to show yet: the notice takes the cards' place
  if (isError && !data) {
    return error
  }

  return (
    <section aria-label="Overview" className="flex flex-col gap-3">
      {/* A failed refresh keeps the older numbers */}
      {isError && error}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Guests" value={number(data?.totalGuests)} />
        <StatCard label="People coming" value={number(data?.peopleComing)} />
        <StatCard label="Not attending" value={number(data?.declined)} />
        <StatCard label="Maybe" value={number(data?.maybe)} />
        <StatCard label="No reply" value={number(data?.pending)} />
        <StatCard label="Households" value={number(data?.households)} />
      </div>
    </section>
  )
}
