import { ChevronRight } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { SUPPORT_CATEGORY_LABELS } from '../constants/supportTexts'
import type { SupportTicketSummary } from '../types/support'
import { formatDateTime } from '../utils/formatDateTime'
import TicketStatusBadge from './TicketStatusBadge'

type TicketRowProps = {
  ticket: SupportTicketSummary
  to: string
}

export default function TicketRow({ ticket, to }: TicketRowProps) {
  return (
    <li className="flex items-center gap-4 rounded-card-sm border border-line-subtle bg-surface p-4">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="max-w-full min-w-0">
          <h3 className="text-body font-semibold wrap-break-word text-fg">{ticket.subject}</h3>
          <p className="text-small text-fg-secondary">
            {SUPPORT_CATEGORY_LABELS[ticket.category]} · Updated {formatDateTime(ticket.updatedAt)}
          </p>
        </div>
        <TicketStatusBadge status={ticket.status} />
      </div>
      <ButtonLink
        to={to}
        variant="secondary"
        iconOnly
        aria-label={`Open "${ticket.subject}"`}
        className="shrink-0"
      >
        <ChevronRight />
      </ButtonLink>
    </li>
  )
}
