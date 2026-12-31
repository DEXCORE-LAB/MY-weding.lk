import { Link } from 'react-router'
import { cn } from '../../../utils/cn'
import type { SupportTicketSummary } from '../types/support'
import { formatDateTime } from '../utils/formatDateTime'
import TicketCategoryChip from './TicketCategoryChip'
import TicketStatusBadge from './TicketStatusBadge'

type TicketRowProps = {
  ticket: SupportTicketSummary
  to: string
  selected: boolean
  // Side by side: the page stays where it is and the focus moves to the ticket
  preventScrollReset: boolean
  onSelect?: () => void
}

// The whole card is the link
export default function TicketRow({
  ticket,
  to,
  selected,
  preventScrollReset,
  onSelect,
}: TicketRowProps) {
  return (
    <li>
      <Link
        to={to}
        preventScrollReset={preventScrollReset}
        onClick={onSelect}
        aria-current={selected ? 'page' : undefined}
        className={cn(
          'flex flex-col gap-2 rounded-card-sm border p-4 transition',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
          selected
            ? 'border-line-strong bg-subtle'
            : 'border-line-subtle bg-surface hover:border-line-default',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          {/* One line, so every row is the same height; the open ticket shows it in full */}
          <h3 className="min-w-0 truncate text-body font-semibold text-fg">{ticket.subject}</h3>
          <TicketStatusBadge status={ticket.status} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <TicketCategoryChip category={ticket.category} />
          <span className="text-small text-fg-secondary">
            Updated {formatDateTime(ticket.updatedAt)}
          </span>
        </div>
      </Link>
    </li>
  )
}
