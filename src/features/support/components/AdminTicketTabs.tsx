import { Link } from 'react-router'
import { cn } from '../../../utils/cn'
import type { AdminTicketFilter } from '../types/support'
import { ADMIN_TICKET_FILTERS, adminTicketQuery } from '../utils/adminTicketList'

type AdminTicketTabsProps = {
  current: AdminTicketFilter
}

// Links, not ARIA tabs (like Vendor approvals): each one is its own URL.
// Only the query changes, so an open ticket stays open. The numbers are in AdminTicketStats
export default function AdminTicketTabs({ current }: AdminTicketTabsProps) {
  return (
    <nav aria-label="Ticket status">
      <ul className="flex flex-wrap gap-1.5">
        {ADMIN_TICKET_FILTERS.map(({ value, label }) => {
          const active = value === current
          return (
            <li key={value}>
              <Link
                to={{ search: adminTicketQuery(value) }}
                preventScrollReset
                aria-current={active ? 'page' : undefined}
                className={cn(
                  // Small enough for one row in the narrow column
                  'inline-flex h-8 items-center rounded-pill border px-2.5 text-small font-medium whitespace-nowrap transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
                  active
                    ? 'border-primary bg-primary text-on-brand'
                    : 'border-line-default bg-surface text-fg hover:bg-subtle',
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
