import { CircleCheck, CircleHelp, CircleMinus, CircleX, type LucideIcon } from 'lucide-react'
import type { RsvpStatus } from '../types/rsvp'
import { cn } from '../../../utils/cn'

type RsvpStatusBadgeProps = {
  status: RsvpStatus
}

type StatusStyle = { label: string; icon: LucideIcon; badge: string; iconColor: string }

// Status colour on the icon and background only; the text stays text-fg for contrast
const statusStyles: Record<RsvpStatus, StatusStyle> = {
  ACCEPTED: { label: 'Attending', icon: CircleCheck, badge: 'bg-success-bg', iconColor: 'text-success' },
  DECLINED: { label: 'Not attending', icon: CircleX, badge: 'bg-error-bg', iconColor: 'text-error' },
  MAYBE: { label: 'Maybe', icon: CircleHelp, badge: 'bg-warning-bg', iconColor: 'text-warning' },
  PENDING: { label: 'No answer', icon: CircleMinus, badge: 'bg-subtle', iconColor: 'text-fg-secondary' },
}

export default function RsvpStatusBadge({ status }: RsvpStatusBadgeProps) {
  const { label, icon: Icon, badge, iconColor } = statusStyles[status]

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
