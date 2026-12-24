import { useRef } from 'react'
import PageContainer from '../../../components/layout/PageContainer'
import ListUpdateError from '../../../components/ui/ListUpdateError'
// Read-only use of the guests feature (LP OK, SMW-123); change nothing there
import { useGuestSummary } from '../../guests/hooks/useGuestSummary'
import OverviewCards from '../components/OverviewCards'
import OverviewHeader from '../components/OverviewHeader'
import { useBudgetSummary } from '../hooks/useBudgetSummary'
import { useTasks } from '../hooks/useTasks'
import { useWeddingDetails } from '../hooks/useWeddingDetails'

// /couple (SMW-123). Every part loads and fails on its own
export default function CoupleOverviewPage() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const wedding = useWeddingDetails()
  const tasks = useTasks()
  const summary = useBudgetSummary()
  const guests = useGuestSummary()

  // Loaded before, but the last refresh failed: the old numbers stay, with one message
  const outdated = [wedding, tasks, summary, guests].filter(
    (query) => query.isError && query.data !== undefined,
  )

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <OverviewHeader wedding={wedding.data} titleRef={titleRef} />
      {outdated.length > 0 && (
        <ListUpdateError
          message="Some of this may be out of date."
          failures={outdated.reduce((total, query) => total + query.errorUpdateCount, 0)}
          isRetrying={outdated.some((query) => query.isFetching)}
          onRetry={() => outdated.forEach((query) => void query.refetch())}
          nextFocusRef={titleRef}
        />
      )}
      <OverviewCards wedding={wedding} tasks={tasks} summary={summary} guests={guests} />
    </PageContainer>
  )
}
