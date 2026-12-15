import { Check } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { useMarkTaskDone } from '../hooks/useMarkTaskDone'
import type { Task } from '../types/task'
import { canMarkDone } from '../utils/taskMoves'

type TaskDoneButtonProps = {
  task: Task
  onDone?: (task: Task) => void
}

// Why the circle is off; mirrors the backend TaskStatusRules
function blockedReason(task: Task) {
  switch (task.status) {
    case 'AWAITING_VENDOR':
    case 'AWAITING_PAYMENT':
      return "can't be marked as done while the booking is in progress"
    case 'CANCELLED':
      return "is cancelled, so it can't be marked as done"
    default:
      return "has a vendor package, so it can't be marked as done here"
  }
}

// The row's done circle: the only quick action on the list (LP)
export default function TaskDoneButton({ task, onDone }: TaskDoneButtonProps) {
  const markDone = useMarkTaskDone({ onDone })

  // Done: a plain check, not a button. Reopening is on the details page
  if (task.status === 'COMPLETED') {
    return (
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-success-bg text-success">
        <Check className="size-4" aria-hidden="true" />
        <span className="sr-only">Done</span>
      </span>
    )
  }

  const allowed = canMarkDone(task)

  return (
    <Button
      variant="outline"
      iconOnly
      className="shrink-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent"
      aria-label={
        allowed ? `Mark "${task.title}" as done` : `"${task.title}" ${blockedReason(task)}`
      }
      // Not disabled: stays focusable so the reason is read out
      aria-disabled={!allowed || undefined}
      isLoading={markDone.isPending}
      onClick={() => {
        if (allowed) markDone.mutate(task)
      }}
    >
      <Check />
    </Button>
  )
}
