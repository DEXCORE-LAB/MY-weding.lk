import type { ReactNode } from 'react'
import { useCloseSupportTicket } from '../hooks/useCloseSupportTicket'
import { useSendSupportMessage } from '../hooks/useSendSupportMessage'
import { parseTicketId, useSupportTicket } from '../hooks/useSupportTicket'
import TicketThread from './TicketThread'

const TEXTS = {
  // Someone else's ticket is a 404 too
  notFound: 'The link may be wrong, or the ticket belongs to another account.',
  closed: 'This ticket is closed. Open a new ticket if you need more help.',
  confirmClose:
    "You can still read it, but a closed ticket can't be opened again or get new messages.",
}

type TicketPanelProps = {
  // Straight from the URL; undefined = nothing picked yet
  ticketId: string | undefined
  backLink: ReactNode
}

// The user's own ticket.
// Give it key={ticketId}: a half-written reply must not move to another ticket
export default function TicketPanel({ ticketId, backLink }: TicketPanelProps) {
  const id = parseTicketId(ticketId)
  const query = useSupportTicket(id)
  const sendMessage = useSendSupportMessage()
  const closeTicket = useCloseSupportTicket()

  return (
    <TicketThread
      ticketId={ticketId}
      id={id}
      query={query}
      backLink={backLink}
      texts={TEXTS}
      onSend={(ticket, body) => sendMessage.mutateAsync({ ticketId: ticket, body })}
      onCloseTicket={closeTicket.mutateAsync}
    />
  )
}
