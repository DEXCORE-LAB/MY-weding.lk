import { Check } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { useMarkTaskDone } from '../hooks/useMarkTaskDone'
import type { Task } from '../types/task'
import { getMarkDoneBlock } from '../utils/statusLock'

type TaskDoneButtonProps = {
  task: Task
  onDone?: (task: Task) => void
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

  const blocked = getMarkDoneBlock(task)
  const label = `Mark "${task.title}" as done`

  return (
    <Button
      variant="outline"
      iconOnly
      className="shrink-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent"
      aria-label={blocked ? `${label}. ${blocked}` : label}
      // Not disabled: stays focusable so the reason is read out
      aria-disabled={blocked !== null || undefined}
      isLoading={markDone.isPending}
      onClick={() => {
        if (!blocked) markDone.mutate(task)
      }}
    >
      <Check />
    </Button>
  )
}
