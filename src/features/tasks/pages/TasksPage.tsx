import { useCallback, useRef, useState } from 'react'
import { CircleAlert, ListChecks, ListFilter, Plus, Wallet } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import PromoBanner from '../../../components/ui/PromoBanner'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { ROUTES } from '../../../constants/routes'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import { useCoupleBookings } from '../../bookings/hooks/useCoupleBookings'
import { findBookingForTask } from '../../bookings/utils/coupleBookingForTask'
import TaskFilterChips from '../components/TaskFilterChips'
import TaskFormModal from '../components/TaskFormModal'
import TaskList from '../components/TaskList'
import TaskListSkeleton from '../components/TaskListSkeleton'
import TaskStatCards from '../components/TaskStatCards'
import { countTasksByFilter, matchesTaskFilter } from '../constants/taskStatus'
import { useBudgetSummary } from '../hooks/useBudgetSummary'
import { useTaskFilter } from '../hooks/useTaskFilter'
import { useTasks } from '../hooks/useTasks'
import { useVendorCategoryNames } from '../hooks/useVendorCategoryNames'
import type { Task } from '../types/task'

// /couple/tasks (SMW-108). Tasks, summary and vendor category names load separately,
// so one failing doesn't break the others
export default function TasksPage() {
  const tasks = useTasks()
  const summary = useBudgetSummary()
  const bookings = useCoupleBookings()
  const { categories, getCategoryText } = useVendorCategoryNames()
  const { filter, setFilter } = useTaskFilter()
  const listHeadingRef = useRef<HTMLHeadingElement>(null)
  const [adding, setAdding] = useState(false)

  // After the done circle: its row may have left this filter, so focus the list heading
  const focusList = useCallback(() => {
    listHeadingRef.current?.focus({ preventScroll: true })
  }, [])

  // Extra, like the category names: the row still works without it
  const getBookedVendor = (task: Task) => {
    if (task.selectedVendorPackageId === null) return undefined
    if (bookings.data) return findBookingForTask(bookings.data, task.id)?.vendorBusinessName
    return bookings.isError ? 'Vendor name not available' : undefined
  }

  const counts = tasks.data ? countTasksByFilter(tasks.data) : undefined
  const visible = tasks.data?.filter((task) => matchesTaskFilter(task, filter))

  let list
  if (tasks.isPending) {
    list = <TaskListSkeleton />
  } else if (!tasks.data) {
    list = (
      <ErrorState
        title="Couldn't load your tasks"
        titleAs="h3"
        error={tasks.error}
        onRetry={tasks.refetch}
        isRetrying={tasks.isFetching}
      />
    )
  } else if (tasks.data.length === 0) {
    list = (
      <EmptyState
        icon={ListChecks}
        title="No tasks yet"
        description="Tasks you add will show up here."
        titleAs="h3"
      />
    )
  } else if (!visible || visible.length === 0) {
    list = (
      <EmptyState
        icon={ListFilter}
        title="No tasks here"
        description="Nothing matches this filter right now."
        titleAs="h3"
        action={{ label: 'Show all tasks', onClick: () => setFilter('all') }}
      />
    )
  } else {
    list = (
      <TaskList
        tasks={visible}
        getCategoryText={getCategoryText}
        getBookedVendor={getBookedVendor}
        onDone={focusList}
      />
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <PromoBanner
        titleAs="h1"
        title="Wedding task list"
        description="Everything to do before the big day, in one place."
        actionSlot={
          <>
            <Button variant="secondary" leftIcon={<Plus />} onClick={() => setAdding(true)}>
              Add task manually
            </Button>
            <ButtonLink to={ROUTES.COUPLE_BUDGET} variant="secondary" leftIcon={<Wallet />}>
              Budget
            </ButtonLink>
          </>
        }
      />

      <TaskFormModal open={adding} onClose={() => setAdding(false)} />

      <TaskStatCards
        tasks={tasks.data}
        tasksFailed={tasks.isError}
        summary={{
          data: summary.data,
          isError: summary.isError,
          isFetching: summary.isFetching,
          refetch: summary.refetch,
        }}
      />

      <section
        aria-labelledby="task-list-heading"
        className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
      >
        <div className="flex flex-col gap-4">
          <h2
            id="task-list-heading"
            ref={listHeadingRef}
            tabIndex={-1}
            className="text-h3 text-fg outline-none"
          >
            All tasks
          </h2>
          <TaskFilterChips value={filter} counts={counts} onChange={setFilter} />
        </div>

        {/* Names are extra: rows still work without them */}
        {categories.isError && (
          <div className="flex flex-col items-start gap-3 rounded-card-sm border border-line-default p-4 sm:flex-row sm:items-center sm:justify-between">
            <p role="alert" className="flex items-center gap-2 text-body text-fg">
              <CircleAlert className="size-4.5 shrink-0 text-error" aria-hidden="true" />
              Couldn't load the vendor category names.
            </p>
            <Button
              variant="outline"
              isLoading={categories.isFetching}
              onClick={() => categories.refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {/* The last refresh failed, so what's on screen can be old. An empty list too (LP) */}
        {tasks.isError && tasks.data && (
          <div className="rounded-card-sm border border-line-default">
            <ListUpdateError
              message="Couldn't update your tasks."
              failures={tasks.errorUpdateCount}
              isRetrying={tasks.isFetching}
              onRetry={tasks.refetch}
              nextFocusRef={listHeadingRef}
            />
          </div>
        )}

        {list}
      </section>
    </PageContainer>
  )
}
