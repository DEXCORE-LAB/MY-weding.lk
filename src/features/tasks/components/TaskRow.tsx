import { ChevronRight } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { getTaskStatusLabel, taskFilterQuery } from '../constants/taskStatus'
import { useTaskFilter } from '../hooks/useTaskFilter'
import type { Task } from '../types/task'
import { formatDate } from '../utils/formatDate'
import { formatMoney } from '../utils/formatMoney'
import { getVendorText } from '../utils/getVendorText'
import TaskDoneButton from './TaskDoneButton'
import TaskStatusBadge from './TaskStatusBadge'

type TaskRowProps = {
  task: Task
  // Or "No longer offered"; undefined while the names load, or if they failed
  categoryName?: string
  onDone?: (task: Task) => void
}

// Outside vendor's price first, then the couple's own estimate. Package price stays hidden
function amountOf(task: Task) {
  if (task.externalPrice !== null) {
    return { text: formatMoney(task.externalPrice), caption: 'Outside vendor price' }
  }
  if (task.estimatedCost !== null) {
    return { text: formatMoney(task.estimatedCost), caption: 'Your estimate' }
  }
  return null
}

export default function TaskRow({ task, categoryName, onDone }: TaskRowProps) {
  const { filter } = useTaskFilter()
  const details = [categoryName, task.dueDate && `Due ${formatDate(task.dueDate)}`].filter(Boolean)
  const vendor = getVendorText(task)
  const amount = amountOf(task)

  return (
    <li className="flex items-start gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 md:items-center">
      <TaskDoneButton task={task} onDone={onDone} />

      {/* Stacked on mobile, columns from md */}
      <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-12 md:items-center md:gap-6">
        <div className="min-w-0 md:col-span-6">
          <h3 className="text-body font-semibold break-words text-fg">{task.title}</h3>
          {details.length > 0 && (
            <p className="text-small text-fg-secondary">{details.join(' · ')}</p>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2 md:col-span-3">
          {/* Skip the text when the badge already says the same thing */}
          {vendor && vendor !== getTaskStatusLabel(task) && (
            <span className="text-body break-words text-fg">{vendor}</span>
          )}
          <TaskStatusBadge task={task} />
        </div>

        <div className="md:col-span-3 md:text-right">
          {amount ? (
            <>
              <p className="text-body font-semibold text-fg">{amount.text}</p>
              <p className="text-small text-fg-secondary">{amount.caption}</p>
            </>
          ) : (
            <p className="text-body text-fg-secondary">
              <span aria-hidden="true">—</span>
              <span className="sr-only">No amount</span>
            </p>
          )}
        </div>
      </div>

      <ButtonLink
        // Keeps the chip, so "Back to tasks" returns to it
        to={ROUTES.coupleTaskDetail(task.id) + taskFilterQuery(filter)}
        variant="secondary"
        iconOnly
        aria-label={`Open "${task.title}"`}
        className="shrink-0"
      >
        <ChevronRight />
      </ButtonLink>
    </li>
  )
}
