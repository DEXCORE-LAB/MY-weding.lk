import { Link } from 'react-router'
import {
  VENDOR_BOOKING_TABS,
  vendorBookingsSearch,
  type VendorBookingTab,
} from '../constants/vendorBookingTabs'
import { cn } from '../../../utils/cn'

type VendorBookingTabsProps = {
  current: VendorBookingTab
  // undefined = not loaded or failed, the Pending tab then shows no number
  pendingCount: number | undefined
}

// Links, not ARIA tabs: each one is its own URL (Back works, can open in a new tab)
export default function VendorBookingTabs({ current, pendingCount }: VendorBookingTabsProps) {
  return (
    <nav aria-label="Booking status">
      <ul className="flex flex-wrap gap-2">
        {VENDOR_BOOKING_TABS.map(({ value, label }) => {
          const active = value === current
          const count = value === 'pending' ? pendingCount : undefined
          return (
            <li key={value}>
              <Link
                to={{ search: vendorBookingsSearch(value) }}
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
