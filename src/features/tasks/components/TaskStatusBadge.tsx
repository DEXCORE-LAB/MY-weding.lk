import {
  BadgeCheck,
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  Handshake,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { getTaskStatusLabel } from '../constants/taskStatus'
import type { Task, TaskStatus } from '../types/task'
import { cn } from '../../../utils/cn'

type BadgeStyle = { icon: LucideIcon; badge: string; iconColor: string }

// Status colour on the icon and background only; the text stays text-fg for contrast
const STYLES: Record<TaskStatus, BadgeStyle> = {
  NO_VENDOR: { icon: CircleDashed, badge: 'bg-subtle', iconColor: 'text-fg-secondary' },
  EXTERNAL_VENDOR: { icon: Store, badge: 'bg-soft', iconColor: 'text-fg-brand' },
  AWAITING_VENDOR: { icon: Clock, badge: 'bg-warning-bg', iconColor: 'text-warning' },
  AWAITING_PAYMENT: { icon: Handshake, badge: 'bg-soft', iconColor: 'text-fg-brand' },
  CONFIRMED: { icon: BadgeCheck, badge: 'bg-success-bg', iconColor: 'text-success' },
  COMPLETED: { icon: CircleCheck, badge: 'bg-success-bg', iconColor: 'text-success' },
  CANCELLED: { icon: CircleX, badge: 'bg-error-bg', iconColor: 'text-error' },
}

type TaskStatusBadgeProps = {
  task: Pick<Task, 'status' | 'vendorCategoryId'>
}

export default function TaskStatusBadge({ task }: TaskStatusBadgeProps) {
  const style = STYLES[task.status]
  const selfTask = task.status === 'NO_VENDOR' && task.vendorCategoryId === null
  const Icon = selfTask ? UserRound : style.icon

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-small font-medium text-fg',
        style.badge,
      )}
    >
      <Icon className={cn('size-3.5', style.iconColor)} aria-hidden="true" />
      {getTaskStatusLabel(task)}
    </span>
  )
}
