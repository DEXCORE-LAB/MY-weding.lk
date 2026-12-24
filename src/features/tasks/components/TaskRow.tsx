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
  // Only for a task with a vendor package
  bookedVendor?: string
  onDone?: (task: Task) => void
}

// The real price first (package or outside vendor), then the couple's own estimate
function amountOf(task: Task) {
  if (task.selectedVendorPackageId !== null && task.selectedPrice !== null) {
    return { text: formatMoney(task.selectedPrice), caption: 'Package price' }
  }
  if (task.externalPrice !== null) {
    return { text: formatMoney(task.externalPrice), caption: 'Outside vendor price' }
  }
  if (task.estimatedCost !== null) {
    return { text: formatMoney(task.estimatedCost), caption: 'Your estimate' }
  }
  return null
}

export default function TaskRow({ task, categoryName, bookedVendor, onDone }: TaskRowProps) {
  const { filter } = useTaskFilter()
  const details = [categoryName, task.dueDate && `Due ${formatDate(task.dueDate)}`].filter(Boolean)
  const vendor = getVendorText(task) ?? bookedVendor
  const amount = amountOf(task)

  return (
    <li className="flex items-start gap-3 py-4 last:pb-0 lg:items-center">
      <TaskDoneButton task={task} onDone={onDone} />

      {/* Stacked on mobile, columns from lg */}
      <div className="grid min-w-0 flex-1 gap-3 lg:grid-cols-12 lg:items-center lg:gap-4">
        <div className="min-w-0 lg:col-span-5">
          <h3 className="text-body font-semibold break-words text-fg">{task.title}</h3>
          {details.length > 0 && (
            <p className="text-small text-fg-secondary">{details.join(' · ')}</p>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2 lg:col-span-4 lg:flex-col lg:items-start lg:gap-1">
          {/* Skip the text when the badge already says the same thing */}
          {vendor && vendor !== getTaskStatusLabel(task) && (
            <span className="max-w-full text-body break-words text-fg">{vendor}</span>
          )}
          <TaskStatusBadge task={task} />
        </div>

        <div className="lg:col-span-3 lg:text-right">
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
