import type { ForumAuthorRole } from '../types/forum'
import ForumVendorBadge from './ForumVendorBadge'

// e.g. 28 Nov 2026
const dateFormat = new Intl.DateTimeFormat('en-LK', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatPostDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date)
}

// First letter of the first and last word, e.g. "Nadeesha & Kasun" -> "NK"
function getInitials(name: string) {
  const words = name.split(/\s+/).filter((word) => /^\p{L}/u.test(word))
  if (words.length === 0) return '?'
  const first = Array.from(words[0])[0]
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : ''
  return (first + last).toUpperCase()
}

type ForumAuthorProps = {
  name: string
  role: ForumAuthorRole
  // ISO date string
  createdAt: string
}

// Initials avatar, name and date; vendors (name = business name) also get a badge.
// Used on cards, the thread and comments
export default function ForumAuthor({ name, role, createdAt }: ForumAuthorProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-small font-semibold text-fg-secondary"
      >
        {getInitials(name)}
      </span>
      <div className="min-w-0">
        {/* Long names truncate; the badge never shrinks */}
        <p className="flex min-w-0 items-center gap-2">
          <span className="truncate text-body font-medium text-fg">{name}</span>
          {role === 'VENDOR' && <ForumVendorBadge />}
        </p>
        <p className="text-small text-fg-secondary">
          <time dateTime={createdAt}>{formatPostDate(createdAt)}</time>
        </p>
      </div>
    </div>
  )
}
