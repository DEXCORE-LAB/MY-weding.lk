import { Link } from 'react-router'
import { cn } from '../../../utils/cn'
import { reviewListSearch } from '../hooks/useReviewListParams'
import type { GalleryVersionStatus } from '../types/coupleGallery'

const TABS: { value: GalleryVersionStatus; label: string }[] = [
  { value: 'PENDING', label: 'Waiting' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

type ReviewStatusTabsProps = {
  current: GalleryVersionStatus
  // undefined = not loaded, the tab then shows no number
  waitingCount: number | undefined
}

// Links, not ARIA tabs: each one is its own URL (Back works, can open in a new tab)
export default function ReviewStatusTabs({ current, waitingCount }: ReviewStatusTabsProps) {
  return (
    <nav aria-label="Review status">
      <ul className="flex flex-wrap gap-2">
        {TABS.map(({ value, label }) => {
          const active = value === current
          return (
            <li key={value}>
              <Link
                to={{ search: reviewListSearch(value) }}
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
                {value === 'PENDING' &&
                  waitingCount !== undefined &&
                  ` (${waitingCount.toLocaleString('en-LK')})`}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
