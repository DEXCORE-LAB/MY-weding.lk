import { useRef, type ReactNode } from 'react'
import VendorAvatar from '../../admin/components/VendorAvatar'
import { SUPPORT_CATEGORY_LABELS } from '../constants/supportTexts'
import { useAdminTicket } from '../hooks/useAdminTicket'
import { useAdminTicketActions } from '../hooks/useAdminTicketActions'
import { parseTicketId } from '../hooks/useSupportTicket'
import { ADMIN_TICKET_TEXTS, roleLabel } from '../utils/adminTicketList'
import { formatDateTime } from '../utils/formatDateTime'
import CloseTicketButton from './CloseTicketButton'
import TicketStatusBadge from './TicketStatusBadge'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="shrink-0 text-fg-secondary">{label}</dt>
      <dd className="min-w-0 text-right font-semibold text-fg">{children}</dd>
    </div>
  )
}

// Right column on wide screens (Figma). Same query as the chat, so no extra request.
// Loading and errors are shown in the chat column
export default function AdminTicketInfo({ ticketId }: { ticketId: string }) {
  const { data: ticket } = useAdminTicket(parseTicketId(ticketId))
  const { close } = useAdminTicketActions()
  const headingRef = useRef<HTMLHeadingElement>(null)

  if (!ticket) return null

  return (
    <div className="flex flex-col gap-4 rounded-card-sm border border-line-subtle bg-surface p-4">
      <div className="flex items-center gap-3 border-b border-line-subtle pb-4">
        <VendorAvatar name={ticket.userName} />
        <div className="min-w-0">
          <p className="text-body font-semibold wrap-anywhere text-fg">{ticket.userName}</p>
          <p className="text-small text-fg-secondary">{roleLabel(ticket.userRole)}</p>
        </div>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-label text-fg uppercase outline-none"
      >
        Ticket info
      </h2>
      <dl className="flex flex-col gap-3 text-small">
        <Fact label="Ticket ID">#{ticket.id}</Fact>
        <Fact label="Category">{SUPPORT_CATEGORY_LABELS[ticket.category]}</Fact>
        <Fact label="Status">
          <TicketStatusBadge status={ticket.status} />
        </Fact>
        <Fact label="Opened">
          <time dateTime={ticket.createdAt}>{formatDateTime(ticket.createdAt)}</time>
        </Fact>
        <Fact label="Updated">
          <time dateTime={ticket.updatedAt}>{formatDateTime(ticket.updatedAt)}</time>
        </Fact>
      </dl>

      <CloseTicketButton
        variant="primary"
        fullWidth
        closed={ticket.status === 'CLOSED'}
        confirmText={ADMIN_TICKET_TEXTS.confirmClose}
        onCloseTicket={() => close.mutateAsync(ticket.id)}
        nextFocusRef={headingRef}
      />
    </div>
  )
}
