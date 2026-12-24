import { useRef } from 'react'
import PageContainer from '../../../components/layout/PageContainer'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import { ROUTES } from '../../../constants/routes'
import { useCoupleBookings } from '../../bookings/hooks/useCoupleBookings'
// Read-only use of the guests feature (LP OK, SMW-123); change nothing there
import { useGuestSummary } from '../../guests/hooks/useGuestSummary'
import OverviewBookings from '../components/OverviewBookings'
import OverviewBudget from '../components/OverviewBudget'
import OverviewCards from '../components/OverviewCards'
import OverviewHeader from '../components/OverviewHeader'
import OverviewNextTasks from '../components/OverviewNextTasks'
import OverviewSection from '../components/OverviewSection'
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
  const bookings = useCoupleBookings()

  // Loaded before, but the last refresh failed: the old numbers stay, with one message
  const outdated = [wedding, tasks, summary, guests, bookings].filter(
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

      {/* Beside the sidebar there's only room for two columns from xl */}
      <div className="grid gap-6 xl:grid-cols-3 xl:items-start">
        <OverviewSection
          title="Next tasks"
          link={{ to: ROUTES.COUPLE_TASKS, label: 'View task list' }}
          query={tasks}
          what="your tasks"
          className="xl:col-span-2"
        >
          {(data) => <OverviewNextTasks tasks={data} />}
        </OverviewSection>
        <OverviewSection
          title="Budget"
          link={{ to: ROUTES.COUPLE_BUDGET, label: 'View budget' }}
          query={summary}
          what="your budget"
        >
          {(data) => <OverviewBudget summary={data} />}
        </OverviewSection>
      </div>

      <OverviewSection
        title="Your bookings"
        link={{ to: ROUTES.COUPLE_VENDORS, label: 'Vendor marketplace' }}
        query={bookings}
        what="your bookings"
      >
        {(data) => <OverviewBookings bookings={data} />}
      </OverviewSection>
    </PageContainer>
  )
}
