import { BadgeCheck, CircleCheck, CircleX, Clock, Handshake, type LucideIcon } from 'lucide-react'
import { cn } from '../../../utils/cn'
import type { CoupleBookingStatus } from '../types/coupleBooking'

type BadgeStyle = { label: string; icon: LucideIcon; badge: string; iconColor: string }

// Same look as the task badge
const STYLES: Record<CoupleBookingStatus, BadgeStyle> = {
  PENDING: {
    label: 'Awaiting vendor',
    icon: Clock,
    badge: 'bg-warning-bg',
    iconColor: 'text-warning',
  },
  ACCEPTED: { label: 'Accepted', icon: Handshake, badge: 'bg-soft', iconColor: 'text-fg-brand' },
  CONFIRMED: {
    label: 'Confirmed',
    icon: BadgeCheck,
    badge: 'bg-success-bg',
    iconColor: 'text-success',
  },
  COMPLETED: {
    label: 'Completed',
    icon: CircleCheck,
    badge: 'bg-success-bg',
    iconColor: 'text-success',
  },
  REJECTED: { label: 'Declined', icon: CircleX, badge: 'bg-error-bg', iconColor: 'text-error' },
  CANCELLED: { label: 'Cancelled', icon: CircleX, badge: 'bg-error-bg', iconColor: 'text-error' },
}

export default function CoupleBookingStatusBadge({ status }: { status: CoupleBookingStatus }) {
  const { label, icon: Icon, badge, iconColor } = STYLES[status]

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-small font-medium text-fg',
        badge,
      )}
    >
      <Icon className={cn('size-3.5', iconColor)} aria-hidden="true" />
      {label}
    </span>
  )
}
