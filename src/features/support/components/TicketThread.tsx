import { useRef } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { MousePointerClick, SearchX } from 'lucide-react'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import { cn } from '../../../utils/cn'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import VendorAvatar from '../../admin/components/VendorAvatar'
import type { SupportMessageRequest, SupportTicketDetail } from '../types/support'
import CloseTicketButton from './CloseTicketButton'
import TicketCategoryChip from './TicketCategoryChip'
import TicketMessages from './TicketMessages'
import TicketReplyForm from './TicketReplyForm'
import TicketSkeleton from './TicketSkeleton'
import TicketStatusBadge from './TicketStatusBadge'

type TicketThreadProps = {
  // Straight from the URL; undefined = nothing picked yet
  ticketId: string | undefined
  // The same id checked; null = not a ticket id
  id: number | null
  query: UseQueryResult<SupportTicketDetail>
  // Admin page (Figma): bars at the top and bottom, tinted messages between them.
  // The card around it then has no padding
  admin?: boolean
  // Admin only: who wrote the ticket, and the line under the subject
  userName?: string
  person?: string
  texts: { notFound: string; closed: string; confirmClose: string }
  onSend: (ticketId: number, body: SupportMessageRequest) => Promise<unknown>
  onCloseTicket: (ticketId: number) => Promise<unknown>
}

// One open ticket, for the user's pages and the admin page
export default function TicketThread({
  ticketId,
  id,
  query,
  admin = false,
  userName,
  person,
  texts,
  onSend,
  onCloseTicket,
}: TicketThreadProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  if (ticketId === undefined) {
    return (
      <EmptyState
        icon={MousePointerClick}
        title="No ticket selected"
        description="Choose a ticket from the list to read it here."
      />
    )
  }

  if (id === null || getErrorStatus(query.error) === 404) {
    return <EmptyState icon={SearchX} title="Ticket not found" description={texts.notFound} />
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
      <div className={cn(admin && 'p-5')}>
        <TicketSkeleton />
      </div>
    )
  }

  const closed = ticket.status === 'CLOSED'

  return (
    <div className={cn('flex flex-col xl:h-full', !admin && 'gap-4')}>
      <header
        className={cn(
          'flex flex-col gap-4 border-b border-line-subtle sm:flex-row sm:items-center sm:justify-between sm:gap-6',
          admin ? 'p-4' : 'pb-4',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {userName !== undefined && <VendorAvatar name={userName} />}
          <div className={cn('flex min-w-0 flex-col items-start', admin ? 'gap-0.5' : 'gap-2')}>
            {!admin && (
              <div className="flex flex-wrap items-center gap-2">
                <TicketStatusBadge status={ticket.status} />
                <TicketCategoryChip category={ticket.category} />
              </div>
            )}
            <h2
              ref={titleRef}
              tabIndex={-1}
              className={cn(
                'max-w-full wrap-anywhere text-fg outline-none',
                admin ? 'text-h4' : 'text-h3',
              )}
            >
              {ticket.subject}
            </h2>
            {person && <p className="text-small wrap-anywhere text-fg-secondary">{person}</p>}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
          {admin && <TicketStatusBadge status={ticket.status} />}
          <CloseTicketButton
            closed={closed}
            confirmText={texts.confirmClose}
            onCloseTicket={() => onCloseTicket(ticket.id)}
            nextFocusRef={titleRef}
            // The admin's ticket info column has its own button (same 90rem as the page grid)
            className={cn(admin && 'min-[90rem]:hidden')}
          />
        </div>
      </header>

      {/* The last refresh failed, so what's on screen can be old */}
      {query.isError && (
        <div className={cn(admin && 'p-4')}>
          <ListUpdateError
            message="Couldn't check for new messages."
            failures={query.errorUpdateCount}
            isRetrying={query.isFetching}
            onRetry={query.refetch}
            nextFocusRef={titleRef}
          />
        </div>
      )}

      <TicketMessages messages={ticket.messages} userName={userName} />

      {closed ? (
        <p
          className={cn(
            'p-4 text-body text-fg-secondary',
            admin ? 'border-t border-line-subtle' : 'rounded-card-sm bg-subtle',
          )}
        >
          {texts.closed}
        </p>
      ) : (
        <TicketReplyForm userName={userName} onSend={(body) => onSend(ticket.id, body)} />
      )}
    </div>
  )
}
