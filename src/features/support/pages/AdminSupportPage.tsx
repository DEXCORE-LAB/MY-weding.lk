import { useEffect, useRef } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, Inbox } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { ROUTES } from '../../../constants/routes'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cn } from '../../../utils/cn'
import AdminTicketInfo from '../components/AdminTicketInfo'
import AdminTicketPanel from '../components/AdminTicketPanel'
import AdminTicketRow from '../components/AdminTicketRow'
import AdminTicketStats from '../components/AdminTicketStats'
import AdminTicketTabs from '../components/AdminTicketTabs'
import TicketListSkeleton from '../components/TicketListSkeleton'
import { useAdminTicketCounts } from '../hooks/useAdminTicketCounts'
import { useAdminTickets } from '../hooks/useAdminTickets'
import type { AdminTicketFilter } from '../types/support'
import { adminTicketQuery, parseAdminTicketFilter } from '../utils/adminTicketList'
import { parseTicketPage } from '../utils/ticketPage'

const PAGE_SIZE = 20

// Same as Tailwind's xl: used in the classes below
const SIDE_BY_SIDE_QUERY = '(min-width: 80rem)'

const EMPTY: Record<AdminTicketFilter, { title: string; description: string }> = {
  ALL: {
    title: 'No tickets yet',
    description: 'Tickets from couples and vendors will show up here.',
  },
  OPEN: {
    title: 'No open tickets',
    description: 'Tickets that wait for a reply will show up here.',
  },
  ANSWERED: {
    title: 'No answered tickets',
    description: 'Tickets you reply to will show up here.',
  },
  CLOSED: { title: 'No closed tickets', description: 'Closed tickets will show up here.' },
}

// /admin/support and /admin/support/:ticketId (SMW-138).
// Figma: list, chat and ticket info in three columns. Without room for the info it's two,
// and on small screens the list and the ticket show one at a time
export default function AdminSupportPage() {
  const { ticketId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const status = parseAdminTicketFilter(searchParams)
  const page = parseTicketPage(searchParams)
  const tickets = useAdminTickets({ status, page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = tickets
  const { counts, isError: countsFailed } = useAdminTicketCounts()
  const sideBySide = useMediaQuery(SIDE_BY_SIDE_QUERY)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  const hasTicket = ticketId !== undefined
  // Changing the list page keeps the ticket open
  const here = hasTicket ? ROUTES.adminSupportTicket(ticketId) : ROUTES.ADMIN_SUPPORT

  // A page past the end (old link, or its last ticket was just answered): go to the last page
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPastEnd = data !== undefined && !isPlaceholderData && page > lastPage
  useEffect(() => {
    if (isPastEnd) {
      navigate(here + adminTicketQuery(status, lastPage), {
        replace: true,
        preventScrollReset: true,
      })
    }
  }, [isPastEnd, lastPage, here, status, navigate])

  const changePage = (nextPage: number) => {
    navigate(here + adminTicketQuery(status, nextPage), { preventScrollReset: true })
    // Bring keyboard and screen reader users to the new results too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  // The old tab was empty: don't show its message under the new tab
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0

  let list
  if (tickets.isPending || isPastEnd || isLoadingFromEmpty) {
    list = <TicketListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title="Couldn't load the tickets"
        titleAs="h3"
        error={tickets.error}
        onRetry={tickets.refetch}
        isRetrying={tickets.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    list = <EmptyState icon={Inbox} titleAs="h3" {...EMPTY[status]} />
  } else {
    list = (
      <>
        <ul className="flex flex-col gap-1" aria-busy={isPlaceholderData}>
          {data.content.map((ticket) => (
            <AdminTicketRow
              key={ticket.id}
              ticket={ticket}
              showStatus={status === 'ALL'}
              to={ROUTES.adminSupportTicket(ticket.id) + adminTicketQuery(status, page)}
              selected={String(ticket.id) === ticketId}
              preventScrollReset={sideBySide}
              onSelect={
                sideBySide ? () => panelRef.current?.focus({ preventScroll: true }) : undefined
              }
            />
          ))}
        </ul>
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          // Wraps in the narrow column
          className="flex-wrap"
        />
      </>
    )
  }

  return (
    // Side by side: the page is one screen high; the list and the messages scroll on their own
    <PageContainer className="flex flex-col gap-5 py-10 xl:h-svh xl:min-h-160 xl:py-6">
      <title>Support center – Start My Wedding</title>

      {/* Small screens: an open ticket has the page for itself */}
      <h1 className={cn('shrink-0 text-h1 text-fg', hasTicket && 'sr-only xl:not-sr-only')}>
        Support center
      </h1>
      <AdminTicketStats
        counts={counts}
        isError={countsFailed}
        className={cn('shrink-0', hasTicket ? 'hidden xl:grid' : 'grid')}
      />

      {hasTicket && (
        <Link
          to={ROUTES.ADMIN_SUPPORT + adminTicketQuery(status, page)}
          className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary xl:hidden"
        >
          <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
          Back to tickets
        </Link>
      )}

      <div className="grid items-start gap-5 xl:min-h-0 xl:flex-1 xl:grid-cols-[19rem_minmax(0,1fr)] xl:grid-rows-1 min-[90rem]:grid-cols-[19rem_minmax(0,1fr)_16rem]">
        <section
          aria-labelledby="admin-ticket-list-heading"
          className={cn(
            'min-w-0 flex-col gap-4 rounded-card-sm border border-line-subtle bg-surface p-4 xl:h-full xl:overflow-y-auto',
            hasTicket ? 'hidden xl:flex' : 'flex',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2
              id="admin-ticket-list-heading"
              ref={headingRef}
              tabIndex={-1}
              className="scroll-mt-20 text-h3 text-fg outline-none"
            >
              Tickets
            </h2>
            {isPlaceholderData ? (
              <Loader size="sm" label="Updating tickets" showLabel />
            ) : (
              counts.OPEN !== undefined && (
                <span className="rounded-pill bg-soft px-2.5 py-0.5 text-small font-semibold text-fg">
                  {counts.OPEN.toLocaleString('en-LK')} open
                </span>
              )
            )}
          </div>

          <AdminTicketTabs current={status} />

          {/* The last refresh failed, so what's on screen can be old */}
          {tickets.isError && data && (
            <ListUpdateError
              message="Couldn't update the tickets."
              failures={tickets.errorUpdateCount}
              isRetrying={tickets.isFetching}
              onRetry={tickets.refetch}
              nextFocusRef={headingRef}
            />
          )}

          {list}
        </section>

        <section
          ref={panelRef}
          tabIndex={-1}
          aria-label="Ticket"
          className={cn(
            // Its bars go to the edges, so no padding here
            'min-w-0 rounded-card-sm border border-line-subtle bg-surface outline-none xl:h-full xl:overflow-y-auto',
            // No info column yet: use its space
            !hasTicket && 'hidden xl:block min-[90rem]:col-span-2',
          )}
        >
          <AdminTicketPanel key={ticketId} ticketId={ticketId} />
        </section>

        {hasTicket && (
          <aside
            aria-label="Ticket info"
            className="hidden max-h-full min-w-0 overflow-y-auto min-[90rem]:block"
          >
            <AdminTicketInfo key={ticketId} ticketId={ticketId} />
          </aside>
        )}
      </div>
    </PageContainer>
  )
}
