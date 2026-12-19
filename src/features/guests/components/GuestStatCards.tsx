import type { GuestSummary } from '../types/guest'
import GuestSummaryError from './GuestSummaryError'
import StatCard from './StatCard'

type GuestStatCardsProps = {
  data?: GuestSummary
  isError: boolean
  isFetching: boolean
  refetch: () => unknown
}

const number = (value: number | undefined) => value?.toLocaleString('en-LK')

// TODO(M4): "Households replied" card once the summary has householdsResponded (backend step 3)
export default function GuestStatCards({ data, isError, isFetching, refetch }: GuestStatCardsProps) {
  // Nothing to show yet: the notice takes the cards' place
  if (isError && !data) {
    return <GuestSummaryError onRetry={refetch} isRetrying={isFetching} />
  }

  return (
    <section aria-label="Overview" className="flex flex-col gap-3">
      {/* A failed refresh keeps the older numbers */}
      {isError && <GuestSummaryError onRetry={refetch} isRetrying={isFetching} />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
