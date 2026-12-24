import { Link } from 'react-router'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import type { Task } from '../types/task'
import { formatDate } from '../utils/formatDate'
import { getNextTasks } from '../utils/nextTasks'
import { daysUntil } from '../utils/sriLankaDate'
import { overviewRowClasses } from './overviewRowClasses'
import TaskStatusBadge from './TaskStatusBadge'

const MAX_TASKS = 5

function DueText({ dueDate }: { dueDate: string | null }) {
  if (dueDate === null) return 'No due date'
  if (daysUntil(dueDate) >= 0) return `Due ${formatDate(dueDate)}`
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-fg">
      <CircleAlert className="size-3.5 shrink-0 text-error" aria-hidden="true" />
      Overdue · {formatDate(dueDate)}
    </span>
  )
}

export default function OverviewNextTasks({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) {
    return <p className="text-body text-fg-secondary">No tasks yet. Add your first one.</p>
  }

  const next = getNextTasks(tasks)
  if (next.length === 0) {
    return (
      <p className="flex items-center gap-2 text-body text-fg">
        <CircleCheck className="size-4.5 shrink-0 text-success" aria-hidden="true" />
        All your tasks are done.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {next.slice(0, MAX_TASKS).map((task) => (
        <li key={task.id}>
          <Link to={ROUTES.coupleTaskDetail(task.id)} className={overviewRowClasses}>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body font-semibold break-words text-fg">{task.title}</span>
              <span className="text-small text-fg-secondary">
                <DueText dueDate={task.dueDate} />
              </span>
            </span>
            <span className="flex shrink-0">
              <TaskStatusBadge task={task} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
