import { Lock, Mail } from 'lucide-react'
import { formatDayMonthYear } from '../utils/formatRsvpDates'

type ReplyByBadgeProps = {
  open: boolean
  deadline: string | null
}

// Pill above the invitation card; nothing to show when open without a deadline
export default function ReplyByBadge({ open, deadline }: ReplyByBadgeProps) {
  if (open && !deadline) return null
  const Icon = open ? Mail : Lock

  return (
    <p className="inline-flex items-center gap-2 self-center rounded-pill border border-accent bg-surface px-4 py-1.5 text-body font-medium text-fg">
      <Icon className="size-4 shrink-0 text-fg-brand" aria-hidden="true" />
      {open && deadline ? (
        <span>
          Kindly reply by <time dateTime={deadline}>{formatDayMonthYear(deadline)}</time>
        </span>
      ) : (
        'Replies closed'
      )}
    </p>
  )
}
