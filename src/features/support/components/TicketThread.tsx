import { useRef, type ReactNode } from 'react'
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

// Side by side the card is as high as the screen: its short messages go in the middle
const middleClasses = 'xl:flex xl:min-h-full xl:flex-col xl:justify-center'

type TicketThreadProps = {
  // Straight from the URL; undefined = nothing picked yet
  ticketId: string | undefined
  // The same id checked; null = not a ticket id
  id: number | null
  query: UseQueryResult<SupportTicketDetail>
  // For smaller screens, where the list isn't next to the ticket
  backLink: ReactNode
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
  backLink,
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
      <div className={middleClasses}>
        <EmptyState
          icon={MousePointerClick}
          title="No ticket selected"
          description="Choose a ticket from the list to read it here."
        />
      </div>
    )
  }

  const notFound = id === null || getErrorStatus(query.error) === 404
  const ticket = notFound ? undefined : query.data
  const closed = ticket?.status === 'CLOSED'

  // Smaller screens: above the part that scrolls, so it's always in reach
  const topRow = (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between gap-6 xl:hidden',
        admin ? 'border-b border-line-subtle px-4 py-3' : 'pb-3',
      )}
    >
      {backLink}
      {ticket && (
        <CloseTicketButton
          closed={closed}
          confirmText={texts.confirmClose}
          onCloseTicket={() => onCloseTicket(ticket.id)}
          nextFocusRef={titleRef}
        />
      )}
    </div>
  )

  if (!ticket) {
    let content
    if (notFound) {
      content = (
        <div className={middleClasses}>
          <EmptyState icon={SearchX} title="Ticket not found" description={texts.notFound} />
        </div>
      )
    } else if (query.isError) {
      content = (
        <ErrorState
          title="Couldn't load this ticket"
          error={query.error}
          onRetry={query.refetch}
          isRetrying={query.isFetching}
        />
      )
    } else {
      content = (
        <div className={cn(admin && 'p-5')}>
          <TicketSkeleton />
        </div>
      )
    }
    return (
      <>
        {topRow}
        {content}
      </>
    )
  }

  const thread = (
    <div className={cn('flex min-h-0 flex-auto flex-col xl:h-full', !admin && 'gap-4')}>
      {/* Smaller screens: this box scrolls, above the reply box. From xl it's gone (contents)
          and only the messages scroll. Its side padding keeps focus rings visible */}
      <div
        className={cn(
          'flex min-h-0 flex-auto flex-col overflow-y-auto overscroll-contain xl:contents',
          !admin && '-mx-2 gap-4 px-2',
        )}
      >
        <header
          className={cn(
            // Stays in view, except when there's little room (data-short, useTicketScreen)
            'sticky top-0 z-10 flex shrink-0 flex-col gap-4 border-b border-line-subtle bg-surface group-data-short/ticket:static sm:flex-row sm:items-center sm:justify-between sm:gap-6 xl:static',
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
          <div
            className={cn(
              'shrink-0 flex-wrap items-center gap-2 self-start sm:self-center',
              // Without the badge it's empty on smaller screens: no gap for it
              admin ? 'flex' : 'hidden xl:flex',
            )}
          >
            {admin && <TicketStatusBadge status={ticket.status} />}
            <CloseTicketButton
              closed={closed}
              confirmText={texts.confirmClose}
              onCloseTicket={() => onCloseTicket(ticket.id)}
              nextFocusRef={titleRef}
              // Smaller screens have it in the top row, and the admin's ticket info column has
              // its own (same 90rem as the page grid)
              className={cn('max-xl:hidden', admin && 'min-[90rem]:hidden')}
            />
          </div>
        </header>

        {/* The last refresh failed, so what's on screen can be old */}
        {query.isError && (
          <div className={cn('shrink-0', admin && 'p-4')}>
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
      </div>

      {closed ? (
        <p
          className={cn(
            'shrink-0 p-4 text-body text-fg-secondary',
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

  return (
    <>
      {topRow}
      {thread}
    </>
  )
}
