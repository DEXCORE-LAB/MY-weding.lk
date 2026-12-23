import { useEffect, useRef, useState } from 'react'
import { CircleCheck, MousePointerClick, SearchX } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useCloseSupportTicket } from '../hooks/useCloseSupportTicket'
import { parseTicketId, useSupportTicket } from '../hooks/useSupportTicket'
import TicketCategoryChip from './TicketCategoryChip'
import TicketMessages from './TicketMessages'
import TicketReplyForm from './TicketReplyForm'
import TicketSkeleton from './TicketSkeleton'
import TicketStatusBadge from './TicketStatusBadge'

type TicketPanelProps = {
  // Straight from the URL; undefined = nothing picked yet
  ticketId: string | undefined
}

// Give it key={ticketId}: a half-written reply must not move to another ticket
export default function TicketPanel({ ticketId }: TicketPanelProps) {
  const id = parseTicketId(ticketId)
  const query = useSupportTicket(id)
  const closeTicket = useCloseSupportTicket()
  const [confirming, setConfirming] = useState(false)
  const [closedHere, setClosedHere] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)

  // "Close ticket" is gone after closing, so the focus needs a new place
  useEffect(() => {
    if (closedHere && !confirming) titleRef.current?.focus({ preventScroll: true })
  }, [closedHere, confirming])

  if (ticketId === undefined) {
    return (
      <EmptyState
        icon={MousePointerClick}
        title="No ticket selected"
        description="Choose a ticket from the list to read it here."
      />
    )
  }

  // Someone else's ticket is a 404 too
  if (id === null || getErrorStatus(query.error) === 404) {
    return (
      <EmptyState
        icon={SearchX}
        title="Ticket not found"
        description="The link may be wrong, or the ticket belongs to another account."
      />
    )
  }

  const ticket = query.data
  if (!ticket) {
    return query.isError ? (
      <ErrorState
        title="Couldn't load this ticket"
        error={query.error}
        onRetry={query.refetch}
        isRetrying={query.isFetching}
      />
    ) : (
      <TicketSkeleton />
    )
  }

  return (
    <div className="flex flex-col gap-4 xl:h-full">
      <header className="flex flex-col gap-4 border-b border-line-subtle pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <TicketStatusBadge status={ticket.status} />
            <TicketCategoryChip category={ticket.category} />
          </div>
          <h2
            ref={titleRef}
            tabIndex={-1}
            className="max-w-full text-h3 wrap-anywhere text-fg outline-none"
          >
            {ticket.subject}
          </h2>
        </div>
        {ticket.status !== 'CLOSED' && (
          <Button
            variant="outline"
            className="shrink-0 self-start sm:self-center"
            leftIcon={<CircleCheck />}
            onClick={() => setConfirming(true)}
          >
            Close ticket
          </Button>
        )}
      </header>

      {/* The last refresh failed, so what's on screen can be old */}
      {query.isError && (
        <ListUpdateError
          message="Couldn't check for new replies."
          failures={query.errorUpdateCount}
          isRetrying={query.isFetching}
          onRetry={query.refetch}
          nextFocusRef={titleRef}
        />
      )}

      <TicketMessages messages={ticket.messages} />

      {ticket.status === 'CLOSED' ? (
        <p className="rounded-card-sm bg-subtle p-4 text-body text-fg-secondary">
          This ticket is closed. Open a new ticket if you need more help.
        </p>
      ) : (
        <TicketReplyForm ticketId={ticket.id} />
      )}

      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Close this ticket?"
        message="You can still read it, but a closed ticket can't be opened again or get new messages."
        confirmLabel="Close ticket"
        cancelLabel="Keep it open"
        icon={CircleCheck}
        onConfirm={async () => {
          await closeTicket.mutateAsync(ticket.id)
          setClosedHere(true)
          notify.success('Ticket closed')
        }}
      />
    </div>
  )
}
