import { PiggyBank } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import type { BudgetSummary } from '../types/budget'
import type { Task } from '../types/task'
import BudgetNumbersError from './BudgetNumbersError'
import BudgetStatCards from './BudgetStatCards'
import StatCard from '../../../components/ui/StatCard'

type SummaryState = {
  data?: BudgetSummary
  isError: boolean
  isFetching: boolean
  refetch: () => unknown
}

type TaskStatCardsProps = {
  // undefined while loading (or failed: the list shows that error)
  tasks?: Task[]
  tasksFailed: boolean
  summary: SummaryState
}

function TasksCompleted({ tasks, tasksFailed }: Pick<TaskStatCardsProps, 'tasks' | 'tasksFailed'>) {
  let value
  if (tasks) {
    const done = tasks.filter((task) => task.status === 'COMPLETED').length
    value = (
      <>
        <span aria-hidden="true">
          {done} / {tasks.length}
        </span>
        <span className="sr-only">
          {done} of {tasks.length}
        </span>
      </>
    )
  } else if (tasksFailed) {
    value = '—'
  }
  return <StatCard label="Tasks completed" value={value} />
}

// The summary can fail on its own without hiding the task list
function BudgetCards({ summary }: { summary: SummaryState }) {
  const { data } = summary

  if (summary.isError && !data) {
    return (
      <BudgetNumbersError
        onRetry={summary.refetch}
        isRetrying={summary.isFetching}
        className="xl:col-span-4"
      />
    )
  }

  // No total yet: a message instead of numbers
  if (data && data.totalBudget === null) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-card-sm bg-surface p-4 xl:col-span-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-fg-brand">
          <PiggyBank className="size-5" aria-hidden="true" />
        </span>
        {/* basis: on a phone the link drops to its own line */}
        <div className="min-w-0 grow basis-48">
          <p className="text-body font-semibold text-fg">Set your budget</p>
          <p className="text-small text-fg-secondary">
            Add your total budget to see what you've spent and what's left.
          </p>
        </div>
        <ButtonLink to={ROUTES.COUPLE_BUDGET} variant="outline" className="shrink-0">
          Set budget
        </ButtonLink>
      </div>
    )
  }

  return <BudgetStatCards summary={data} />
}

export default function TaskStatCards({ tasks, tasksFailed, summary }: TaskStatCardsProps) {
  return (
    <section aria-label="Overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <TasksCompleted tasks={tasks} tasksFailed={tasksFailed} />
      <BudgetCards summary={summary} />
    </section>
  )
}
