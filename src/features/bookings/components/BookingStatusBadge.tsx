import { Ban, BadgeCheck, CheckCheck, CircleCheck, CircleX, Clock, type LucideIcon } from 'lucide-react'
import { cn } from '../../../utils/cn'

// Shared by the vendor and couple booking pages (LP)
type BookingStatus = 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'COMPLETED' | 'REJECTED' | 'CANCELLED'

type BadgeStyle = { label: string; icon: LucideIcon; badge: string; iconColor: string }

// Status colour on the icon and background only; the text stays text-fg for contrast
const STYLES: Record<BookingStatus, BadgeStyle> = {
  PENDING: { label: 'Pending', icon: Clock, badge: 'bg-warning-bg', iconColor: 'text-warning' },
  ACCEPTED: { label: 'Accepted', icon: CircleCheck, badge: 'bg-soft', iconColor: 'text-fg-brand' },
  CONFIRMED: {
    label: 'Confirmed',
    icon: BadgeCheck,
    badge: 'bg-success-bg',
    iconColor: 'text-success',
  },
  COMPLETED: {
    label: 'Completed',
    icon: CheckCheck,
    badge: 'bg-success-bg',
    iconColor: 'text-success',
  },
  REJECTED: { label: 'Rejected', icon: CircleX, badge: 'bg-error-bg', iconColor: 'text-error' },
  CANCELLED: {
    label: 'Cancelled',
    icon: Ban,
    badge: 'bg-subtle',
    iconColor: 'text-fg-secondary',
  },
}

type BookingStatusBadgeProps = {
  status: BookingStatus
  // Other words for some statuses, e.g. on the couple pages
  labels?: Partial<Record<BookingStatus, string>>
}

export default function BookingStatusBadge({ status, labels }: BookingStatusBadgeProps) {
  const { label, icon: Icon, badge, iconColor } = STYLES[status]

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-small font-medium text-fg',
        badge,
      )}
    >
      <Icon className={cn('size-3.5', iconColor)} aria-hidden="true" />
      {labels?.[status] ?? label}
    </span>
  )
}
