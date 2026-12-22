import { Link } from 'react-router'
import { APPLICATION_FILTERS } from '../constants/vendorApplications'
import { applicationListSearch } from '../hooks/useApplicationListParams'
import type { ApplicationFilter } from '../types/vendorApplication'
import { cn } from '../../../utils/cn'

type ApplicationStatusTabsProps = {
  current: ApplicationFilter
  // undefined = not loaded, the tab then shows no number
  counts: Record<ApplicationFilter, number | undefined>
}

// Links, not ARIA tabs: each one is its own URL (Back works, can open in a new tab)
export default function ApplicationStatusTabs({ current, counts }: ApplicationStatusTabsProps) {
  return (
    <nav aria-label="Application status">
      <ul className="flex flex-wrap gap-2">
        {APPLICATION_FILTERS.map(({ value, label }) => {
          const active = value === current
          const count = counts[value]
          return (
            <li key={value}>
              <Link
                to={{ search: applicationListSearch(value) }}
                preventScrollReset
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center rounded-pill border px-4 text-button whitespace-nowrap transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
                  active
                    ? 'border-primary bg-primary text-on-brand'
                    : 'border-line-default bg-surface text-fg hover:bg-subtle',
                )}
              >
                {label}
                {count !== undefined && ` (${count.toLocaleString('en-LK')})`}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
