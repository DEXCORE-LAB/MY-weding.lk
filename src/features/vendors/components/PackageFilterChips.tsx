import Button from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'
import {
  PACKAGE_FILTER_LABELS,
  PACKAGE_FILTERS,
  type PackageFilter,
  type PackageStats,
} from '../utils/packageStats'

type PackageFilterChipsProps = {
  value: PackageFilter
  stats: PackageStats
  onChange: (filter: PackageFilter) => void
}

// Toggle buttons like the task filter; aria-pressed marks the chosen one
export default function PackageFilterChips({ value, stats, onChange }: PackageFilterChipsProps) {
  return (
    <div role="group" aria-label="Filter packages" className="flex flex-wrap gap-2">
      {PACKAGE_FILTERS.map((filter) => {
        const pressed = filter === value
        return (
          <Button
            key={filter}
            variant={pressed ? 'primary' : 'outline'}
            aria-pressed={pressed}
            onClick={() => onChange(filter)}
          >
            {PACKAGE_FILTER_LABELS[filter]}
            <span
              className={cn(
                'rounded-pill px-1.5 text-small font-semibold',
                pressed ? 'bg-secondary text-on-brand' : 'bg-soft text-fg',
              )}
            >
              {stats[filter]}
            </span>
          </Button>
        )
      })}
    </div>
  )
}
