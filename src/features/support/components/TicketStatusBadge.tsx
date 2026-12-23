import { CircleCheck, Clock, MessageSquareReply, type LucideIcon } from 'lucide-react'
import { cn } from '../../../utils/cn'
import { SUPPORT_STATUS_LABELS } from '../constants/supportTexts'
import type { SupportTicketStatus } from '../types/support'

type BadgeStyle = { icon: LucideIcon; badge: string; iconColor: string }

// Colour on the icon and background only; the text stays text-fg for contrast
const STYLES: Record<SupportTicketStatus, BadgeStyle> = {
  OPEN: { icon: Clock, badge: 'bg-warning-bg', iconColor: 'text-warning' },
  ANSWERED: { icon: MessageSquareReply, badge: 'bg-soft', iconColor: 'text-fg-brand' },
  CLOSED: { icon: CircleCheck, badge: 'bg-success-bg', iconColor: 'text-success' },
}

type TicketStatusBadgeProps = {
  status: SupportTicketStatus
}

export default function TicketStatusBadge({ status }: TicketStatusBadgeProps) {
  const { icon: Icon, badge, iconColor } = STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-small font-medium text-fg',
        badge,
      )}
    >
      <Icon className={cn('size-3.5', iconColor)} aria-hidden="true" />
      {SUPPORT_STATUS_LABELS[status]}
    </span>
  )
}
