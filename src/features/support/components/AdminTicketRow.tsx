import { Link } from 'react-router'
import { cn } from '../../../utils/cn'
import VendorAvatar from '../../admin/components/VendorAvatar'
import type { AdminTicketSummary } from '../types/support'
import { ticketPerson } from '../utils/adminTicketList'
import { formatAgo } from '../utils/formatAgo'
import { formatDateTime } from '../utils/formatDateTime'
import TicketCategoryChip from './TicketCategoryChip'
import TicketStatusBadge from './TicketStatusBadge'

type AdminTicketRowProps = {
  ticket: AdminTicketSummary
  to: string
  selected: boolean
  // Only useful in the All tab; the other tabs have one status
  showStatus: boolean
  // Side by side: the page stays where it is and the focus moves to the ticket
  preventScrollReset: boolean
  onSelect?: () => void
}

// The whole row is the link
export default function AdminTicketRow({
  ticket,
  to,
  selected,
  showStatus,
  preventScrollReset,
  onSelect,
}: AdminTicketRowProps) {
  return (
    <li>
      <Link
        to={to}
        preventScrollReset={preventScrollReset}
        onClick={onSelect}
        aria-current={selected ? 'page' : undefined}
        className={cn(
          'flex items-center gap-3 rounded-card-sm border p-3 transition',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
          selected ? 'border-line-strong bg-surface' : 'border-transparent hover:bg-subtle',
        )}
      >
        <VendorAvatar name={ticket.userName} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 min-w-0 text-body font-semibold wrap-anywhere text-fg">
              {ticket.subject}
            </h3>
            <time dateTime={ticket.updatedAt} className="shrink-0 text-small text-fg-secondary">
              <span aria-hidden="true">{formatAgo(ticket.updatedAt)}</span>
              <span className="sr-only">Updated {formatDateTime(ticket.updatedAt)}</span>
            </time>
          </div>
          <p className="truncate text-small text-fg-secondary">{ticketPerson(ticket)}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <TicketCategoryChip category={ticket.category} />
            {showStatus && <TicketStatusBadge status={ticket.status} />}
          </div>
        </div>
      </Link>
    </li>
  )
}
