import type { ReactNode } from 'react'
import { SUPPORT_CATEGORY_LABELS } from '../constants/supportTexts'
import { useAdminTicket } from '../hooks/useAdminTicket'
import { useAdminTicketActions } from '../hooks/useAdminTicketActions'
import { parseTicketId } from '../hooks/useSupportTicket'
import { ADMIN_TICKET_TEXTS, ticketPerson } from '../utils/adminTicketList'
import TicketThread from './TicketThread'

type AdminTicketPanelProps = {
  // Straight from the URL; undefined = nothing picked yet
  ticketId: string | undefined
  backLink: ReactNode
}

// Anyone's ticket, answered as "Support team".
// Give it key={ticketId}: a half-written reply must not move to another ticket
export default function AdminTicketPanel({ ticketId, backLink }: AdminTicketPanelProps) {
  const id = parseTicketId(ticketId)
  const query = useAdminTicket(id)
  const { reply, close } = useAdminTicketActions()
  const ticket = query.data

  return (
    <TicketThread
      admin
      ticketId={ticketId}
      id={id}
      query={query}
      backLink={backLink}
      userName={ticket?.userName}
      person={
        ticket &&
        `#${ticket.id} · ${SUPPORT_CATEGORY_LABELS[ticket.category]} · ${ticketPerson(ticket)}`
      }
      texts={ADMIN_TICKET_TEXTS}
      onSend={(openId, body) => reply.mutateAsync({ ticketId: openId, body })}
      onCloseTicket={close.mutateAsync}
    />
  )
}
