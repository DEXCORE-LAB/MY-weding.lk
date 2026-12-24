import Button from '../../../components/ui/Button'
import { RSVP_MANAGEMENT_TEXTS as TEXTS } from '../constants/rsvpManagementTexts'
import { RSVP_FILTERS, type RsvpFilter } from '../utils/householdReplies'

type RsvpFilterChipsProps = {
  value: RsvpFilter
  onChange: (filter: RsvpFilter) => void
}

// Toggle buttons like the guest list's chips; aria-pressed marks the chosen one
export default function RsvpFilterChips({ value, onChange }: RsvpFilterChipsProps) {
  return (
    <div role="group" aria-label={TEXTS.filterLabel} className="flex flex-wrap gap-2">
      {RSVP_FILTERS.map((filter) => {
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
            {TEXTS.filters[filter]}
          </Button>
        )
      })}
    </div>
  )
}
