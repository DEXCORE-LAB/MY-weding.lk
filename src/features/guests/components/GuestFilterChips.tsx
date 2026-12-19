import Button from '../../../components/ui/Button'
import { GUEST_FILTER_LABELS, GUEST_FILTERS, type GuestFilter } from '../constants/guestFilters'
import { GUEST_TEXTS } from '../constants/guestTexts'
import { cn } from '../../../utils/cn'

type GuestFilterChipsProps = {
  value: GuestFilter
  onChange: (filter: GuestFilter) => void
  className?: string
}

// Toggle buttons like the task chips; aria-pressed marks the chosen one. No counts: the
// summary totals ignore search and side, so they wouldn't match the list
export default function GuestFilterChips({ value, onChange, className }: GuestFilterChipsProps) {
  return (
    <div
      role="group"
      aria-label={GUEST_TEXTS.filterLabel}
      className={cn('flex flex-wrap gap-2', className)}
    >
      {GUEST_FILTERS.map((filter) => {
        const pressed = filter === value
        return (
          <Button
            key={filter}
            variant={pressed ? 'primary' : 'secondary'}
            aria-pressed={pressed}
            onClick={() => {
              if (!pressed) onChange(filter)
            }}
          >
            {GUEST_FILTER_LABELS[filter]}
          </Button>
        )
      })}
    </div>
  )
}
