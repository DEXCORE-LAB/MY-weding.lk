import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { TriangleAlert } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import type { GuestSummary } from '../../guests/types/guest'
import { countTasksByFilter } from '../constants/taskStatus'
import type { BudgetSummary } from '../types/budget'
import type { Task } from '../types/task'
import type { WeddingDetails } from '../types/wedding'
import { formatDate } from '../utils/formatDate'
import { formatMoney } from '../utils/formatMoney'
import { daysUntil } from '../utils/sriLankaDate'
import MoneyText from './MoneyText'
import OverviewCard from './OverviewCard'

type CardText = { value: ReactNode; note?: ReactNode }

function daysToGo({ weddingDate }: WeddingDetails): CardText {
  if (weddingDate === null) return { value: 'No date yet', note: 'Add your wedding date' }
  const days = daysUntil(weddingDate)
  const note = formatDate(weddingDate)
  if (days < 0) return { value: 'Your wedding date has passed', note }
  if (days === 0) return { value: 'Today', note }
  return { value: days === 1 ? '1 day' : `${days} days`, note }
}

function tasksCompleted(tasks: Task[]): CardText {
  if (tasks.length === 0) return { value: 'No tasks yet', note: 'Add your first task' }
  const { all, done } = countTasksByFilter(tasks)
  return {
    value: (
      <>
        <span aria-hidden="true">
          {done} / {all}
        </span>
        <span className="sr-only">
          {done} of {all}
        </span>
      </>
    ),
    note: done === all ? 'All done' : `${all - done} left`,
  }
}

function budgetRemaining({ totalBudget, remaining, overBudget }: BudgetSummary): CardText {
  if (totalBudget === null || remaining === null) {
    return { value: 'No budget yet', note: 'Set your budget' }
  }
  return {
    value: <MoneyText amount={remaining} />,
    note: overBudget ? (
      <span className="flex items-center gap-1.5">
        <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
        Over budget
      </span>
    ) : (
      `of ${formatMoney(totalBudget)}`
    ),
  }
}

function guestsComing({ totalGuests, peopleComing }: GuestSummary): CardText {
  if (totalGuests === 0) return { value: 'No guests yet', note: 'Add your first guests' }
  return { value: peopleComing, note: `of ${totalGuests} ${totalGuests === 1 ? 'guest' : 'guests'}` }
}

function QueryCard<T>({
  label,
  to,
  query,
  show,
}: {
  label: string
  to: string
  query: UseQueryResult<T>
  show: (data: T) => CardText
}) {
  const { data, isError, refetch } = query
  return (
    <OverviewCard
      label={label}
      to={to}
      {...(data === undefined ? undefined : show(data))}
      failed={isError && data === undefined}
      onRetry={refetch}
    />
  )
}

type OverviewCardsProps = {
  wedding: UseQueryResult<WeddingDetails>
  tasks: UseQueryResult<Task[]>
  summary: UseQueryResult<BudgetSummary>
  guests: UseQueryResult<GuestSummary>
}

// Each card has its own request, so one failing doesn't hide the others
export default function OverviewCards({ wedding, tasks, summary, guests }: OverviewCardsProps) {
  return (
    <section aria-label="At a glance" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <QueryCard label="Days to go" to={ROUTES.COUPLE_PROFILE} query={wedding} show={daysToGo} />
      <QueryCard
        label="Tasks completed"
        to={ROUTES.COUPLE_TASKS}
        query={tasks}
        show={tasksCompleted}
      />
      <QueryCard
        label="Budget remaining"
        to={ROUTES.COUPLE_BUDGET}
        query={summary}
        show={budgetRemaining}
      />
      <QueryCard
        label="Guests coming"
        to={ROUTES.COUPLE_GUESTS}
        query={guests}
        show={guestsComing}
      />
    </section>
  )
}
