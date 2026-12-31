import type { RefObject } from 'react'
import type { GuestSummary, Household } from '../types/guest'
import { GUEST_TEXTS } from '../constants/guestTexts'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import StatCard from '../../../components/ui/StatCard'
import { countReachable } from '../utils/countReachable'

type GuestStatCardsProps = {
  data?: GuestSummary
  // undefined = still loading; null = couldn't load, the households section shows the error
  households?: Household[] | null
  isError: boolean
  failures: number
  isFetching: boolean
  refetch: () => unknown
  // Gets the focus when the notice goes away while "Try again" has it
  nextFocusRef: RefObject<HTMLElement | null>
}

const number = (value: number | undefined) => value?.toLocaleString('en-LK')

function readyText(households: Household[]) {
  if (households.length === 0) return '0'
  return `${number(countReachable(households))} of ${number(households.length)}`
}

export default function GuestStatCards({
  data,
  households,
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
        <StatCard
          label="Total guests"
          value={number(data?.totalGuests)}
          note={data && GUEST_TEXTS.inHouseholds(data.households)}
        />
        {households !== null && (
          <StatCard
            label={GUEST_TEXTS.readyToInvite}
            value={households && readyText(households)}
            note={households && GUEST_TEXTS.readyNote}
          />
        )}
        <StatCard label="People coming" value={number(data?.peopleComing)} />
        <StatCard label="Not attending" value={number(data?.declined)} />
        <StatCard label="Maybe" value={number(data?.maybe)} />
        <StatCard label="No reply" value={number(data?.pending)} />
      </div>
    </section>
  )
}
