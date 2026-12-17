import Button from '../../../components/ui/Button'
import { TASK_FILTER_LABELS, TASK_FILTERS, type TaskFilter } from '../constants/taskStatus'
import { cn } from '../../../utils/cn'

type TaskFilterChipsProps = {
  value: TaskFilter
  // undefined while the tasks load
  counts?: Record<TaskFilter, number>
  onChange: (filter: TaskFilter) => void
  className?: string
}

// Toggle buttons like the forum filter; aria-pressed marks the chosen one
export default function TaskFilterChips({ value, counts, onChange, className }: TaskFilterChipsProps) {
  return (
    <div role="group" aria-label="Filter tasks" className={cn('flex flex-wrap gap-2', className)}>
      {TASK_FILTERS.map((filter) => {
        const pressed = filter === value
        return (
          <Button
            key={filter}
            variant={pressed ? 'primary' : 'secondary'}
            aria-pressed={pressed}
            onClick={() => onChange(filter)}
          >
            {TASK_FILTER_LABELS[filter]}
            {counts && (
              <span
                className={cn(
                  'rounded-pill px-1.5 text-small font-semibold',
                  pressed ? 'bg-secondary text-on-brand' : 'bg-soft text-fg',
                )}
              >
                {counts[filter]}
              </span>
            )}
          </Button>
        )
      })}
    </div>
  )
}
