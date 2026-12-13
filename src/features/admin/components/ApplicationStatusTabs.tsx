import { Link } from 'react-router'
import { APPLICATION_STATUSES } from '../constants/vendorApplications'
import { applicationListSearch } from '../hooks/useApplicationListParams'
import type { VendorApplicationStatus } from '../types/vendorApplication'
import { cn } from '../../../utils/cn'

type ApplicationStatusTabsProps = {
  current: VendorApplicationStatus
}

// Links, not ARIA tabs: each one is its own URL (Back works, can open in a new tab)
export default function ApplicationStatusTabs({ current }: ApplicationStatusTabsProps) {
  return (
    <nav aria-label="Application status">
      <ul className="inline-flex flex-wrap gap-1 rounded-pill bg-subtle p-1">
        {APPLICATION_STATUSES.map(({ value, label }) => {
          const active = value === current
          return (
            <li key={value}>
              <Link
                to={{ search: applicationListSearch(value) }}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center rounded-pill px-4 text-button whitespace-nowrap transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
                  active ? 'bg-primary text-on-brand' : 'text-fg-brand hover:bg-soft',
                )}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
