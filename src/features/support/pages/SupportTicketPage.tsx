import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, CircleCheck, SearchX } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import TicketMessages from '../components/TicketMessages'
import TicketReplyForm from '../components/TicketReplyForm'
import TicketSkeleton from '../components/TicketSkeleton'
import TicketStatusBadge from '../components/TicketStatusBadge'
import { SUPPORT_CATEGORY_LABELS } from '../constants/supportTexts'
import { useCloseSupportTicket } from '../hooks/useCloseSupportTicket'
import { useSupportRoutes } from '../hooks/useSupportRoutes'
import { parseTicketId, useSupportTicket } from '../hooks/useSupportTicket'
import { formatDateTime } from '../utils/formatDateTime'
import { parseTicketPage, ticketPageQuery } from '../utils/ticketPage'

// /couple/support/:ticketId and /vendor/support/:ticketId (SMW-138)
export default function SupportTicketPage() {
  const { ticketId } = useParams()
  const [searchParams] = useSearchParams()
  const links = useSupportRoutes()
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

  const backTo = links.list + ticketPageQuery(parseTicketPage(searchParams))

  // Someone else's ticket is a 404 too
  if (id === null || getErrorStatus(query.error) === 404) {
    return (
      <PageContainer className="py-10">
        <title>Ticket not found – Start My Wedding</title>
        <h1 className="sr-only">Support ticket</h1>
        <EmptyState
          icon={SearchX}
          title="Ticket not found"
          description="The link may be wrong, or the ticket belongs to another account."
          actionSlot={<ButtonLink to={backTo}>Back to support</ButtonLink>}
        />
      </PageContainer>
    )
  }

  const ticket = query.data

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <title>Support ticket – Start My Wedding</title>
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        Back to support
      </Link>

      {ticket ? (
        <>
          <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="flex min-w-0 flex-col items-start gap-2">
              <h1
                ref={titleRef}
                tabIndex={-1}
                className="max-w-full text-h2 wrap-break-word text-fg outline-none"
              >
                {ticket.subject}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <TicketStatusBadge status={ticket.status} />
                <p className="text-small text-fg-secondary">
                  {SUPPORT_CATEGORY_LABELS[ticket.category]} · Opened{' '}
                  {formatDateTime(ticket.createdAt)}
                </p>
              </div>
            </div>
            {ticket.status !== 'CLOSED' && (
              <Button
                variant="outline"
                className="shrink-0 self-start"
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

          <section
            aria-labelledby="ticket-messages-heading"
            className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
          >
            <h2 id="ticket-messages-heading" className="text-h3 text-fg">
              Messages
            </h2>
            <TicketMessages messages={ticket.messages} />

            <div className="border-t border-line-subtle pt-6">
              {ticket.status === 'CLOSED' ? (
                <p className="text-body text-fg-secondary">
                  This ticket is closed. Open a new ticket if you need more help.
                </p>
              ) : (
                <TicketReplyForm ticketId={ticket.id} />
              )}
            </div>
          </section>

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
        </>
      ) : (
        <>
          {/* The subject is the h1 once it loads */}
          <h1 className="sr-only">Support ticket</h1>
          {query.isError ? (
            <ErrorState
              title="Couldn't load this ticket"
              error={query.error}
              onRetry={query.refetch}
              isRetrying={query.isFetching}
            />
          ) : (
            <TicketSkeleton />
          )}
        </>
      )}
    </PageContainer>
  )
}
