import { Link } from 'react-router'
import { cn } from '../../../utils/cn'
import { ADMIN_FORUM_TABS, VISIBILITY_PARAM } from '../constants/adminForumTabs'
import type { ForumPostVisibility } from '../types/forum'

type AdminForumTabsProps = {
  // undefined = All
  current?: ForumPostVisibility
  // The page's URL params: a tab keeps the category and search, and starts at page 1
  params: URLSearchParams
}

function tabSearch(params: URLSearchParams, value?: ForumPostVisibility) {
  const next = new URLSearchParams(params)
  next.delete('page')
  next.delete(VISIBILITY_PARAM)
  if (value) next.set(VISIBILITY_PARAM, value)
  return next.toString()
}

// Links, not ARIA tabs: each one is its own URL
export default function AdminForumTabs({ current, params }: AdminForumTabsProps) {
  return (
    <nav aria-label="Post visibility">
      <ul className="flex flex-wrap gap-2">
        {ADMIN_FORUM_TABS.map(({ value, label }) => {
          const active = value === current
          return (
            <li key={label}>
              <Link
                to={{ search: tabSearch(params, value) }}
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
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
