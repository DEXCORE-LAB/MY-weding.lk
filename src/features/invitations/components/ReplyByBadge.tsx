import { Lock, Mail } from 'lucide-react'
import { formatDayMonthYear } from '../utils/formatRsvpDates'

type ReplyByBadgeProps = {
  rsvpOpen: boolean
  rsvpDeadline: string | null
}

// Pill above the invitation card; nothing to show when open without a deadline
export default function ReplyByBadge({ rsvpOpen, rsvpDeadline }: ReplyByBadgeProps) {
  if (rsvpOpen && !rsvpDeadline) return null
  const Icon = rsvpOpen ? Mail : Lock

  return (
    <p className="inline-flex items-center gap-2 self-center rounded-pill border border-accent bg-surface px-4 py-1.5 text-body font-medium text-fg">
      <Icon className="size-4 shrink-0 text-fg-brand" aria-hidden="true" />
      {rsvpOpen && rsvpDeadline ? (
        <span>
          Kindly reply by <time dateTime={rsvpDeadline}>{formatDayMonthYear(rsvpDeadline)}</time>
        </span>
      ) : (
        'Replies closed'
      )}
    </p>
  )
}
