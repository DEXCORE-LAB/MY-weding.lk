import { CircleAlert, PiggyBank, TriangleAlert } from 'lucide-react'
import Button from '../../../components/ui/Button'
import type { BudgetSummary } from '../types/budget'
import type { Task } from '../types/task'
import { formatMoney } from '../utils/formatMoney'
import StatCard from './StatCard'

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
      <div className="flex flex-col items-start gap-3 rounded-card-sm bg-surface p-4 sm:flex-row sm:items-center sm:justify-between lg:col-span-4">
        <p role="alert" className="flex items-center gap-2 text-body text-fg">
          <CircleAlert className="size-4.5 shrink-0 text-error" aria-hidden="true" />
          Couldn't load your budget numbers.
        </p>
        <Button variant="outline" isLoading={summary.isFetching} onClick={() => summary.refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  // No total yet: a message instead of numbers. The budget page link comes in step 6
  if (data && data.totalBudget === null) {
    return (
      <div className="flex items-center gap-3 rounded-card-sm bg-surface p-4 lg:col-span-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-fg-brand">
          <PiggyBank className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-body font-semibold text-fg">Set your budget</p>
          <p className="text-small text-fg-secondary">
            Add your total budget to see what you've spent and what's left.
          </p>
        </div>
      </div>
    )
  }

  const money = (amount: number | null | undefined) =>
    amount === null || amount === undefined ? undefined : formatMoney(amount)

  return (
    <>
      <StatCard label="Total budget" value={money(data?.totalBudget)} />
      <StatCard label="Spent" value={money(data?.spent)} />
      <StatCard label="Commitments" value={money(data?.commitments)} />
      <StatCard
        label="Remaining"
        value={money(data?.remaining)}
        note={
          data?.overBudget && (
            <span className="flex items-center gap-1.5">
              <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
              Over budget
            </span>
          )
        }
      />
    </>
  )
}

export default function TaskStatCards({ tasks, tasksFailed, summary }: TaskStatCardsProps) {
  return (
    <section aria-label="Overview" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <TasksCompleted tasks={tasks} tasksFailed={tasksFailed} />
      <BudgetCards summary={summary} />
    </section>
  )
}
