import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { LifeBuoy, Plus } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import PromoBanner from '../../../components/ui/PromoBanner'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cn } from '../../../utils/cn'
import NewTicketModal from '../components/NewTicketModal'
import TicketBackLink from '../components/TicketBackLink'
import TicketListSkeleton from '../components/TicketListSkeleton'
import TicketPanel from '../components/TicketPanel'
import TicketRow from '../components/TicketRow'
import { useSupportRoutes } from '../hooks/useSupportRoutes'
import { useSupportTickets } from '../hooks/useSupportTickets'
import { useTicketScreen } from '../hooks/useTicketScreen'
import { parseTicketPage, ticketPageQuery } from '../utils/ticketPage'

const PAGE_SIZE = 10

// Same as Tailwind's xl: used in the classes below
const SIDE_BY_SIDE_QUERY = '(min-width: 80rem)'

const COUPLE_BANNER = {
  title: 'Support & complaints',
  description: 'Get help with your planning, or tell us about a problem.',
}
const VENDOR_BANNER = {
  title: 'Support tickets',
  description: 'Raise an issue with the Start My Wedding team and follow every reply in one place.',
}

// /couple/support, /vendor/support and both with /:ticketId (SMW-138).
// Wide screens: list and ticket side by side (Figma). Smaller ones: one at a time
export default function SupportPage() {
  const { ticketId } = useParams()
  const links = useSupportRoutes()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const page = parseTicketPage(searchParams)
  const tickets = useSupportTickets({ page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = tickets
  const sideBySide = useMediaQuery(SIDE_BY_SIDE_QUERY)
  const [creating, setCreating] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  const hasTicket = ticketId !== undefined
  const contentRef = useTicketScreen(hasTicket && !sideBySide)
  // Changing the list page keeps the ticket open
  const here = hasTicket ? links.ticket(ticketId) : links.list

  // A page past the end (old link): go to the last page instead
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPastEnd = data !== undefined && !isPlaceholderData && page > lastPage
  useEffect(() => {
    if (isPastEnd) {
      navigate(here + ticketPageQuery(lastPage), { replace: true, preventScrollReset: true })
    }
  }, [isPastEnd, lastPage, here, navigate])

  const changePage = (nextPage: number) => {
    navigate(here + ticketPageQuery(nextPage), { preventScrollReset: true })
    // Bring keyboard and screen reader users to the new results too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  // Nothing to pick from: no empty panel next to the empty list
  const showPanel = hasTicket || data?.totalElements !== 0

  let list
  if (tickets.isPending || isPastEnd) {
    list = <TicketListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title="Couldn't load your tickets"
        titleAs="h3"
        error={tickets.error}
        onRetry={tickets.refetch}
        isRetrying={tickets.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    list = (
      <EmptyState
        icon={LifeBuoy}
        title="No tickets yet"
        description="Need help with something? Open a ticket and our team will answer you here."
        titleAs="h3"
      />
    )
  } else {
    list = (
      <>
        <ul className="flex flex-col gap-3" aria-busy={isPlaceholderData}>
          {data.content.map((ticket) => (
            <TicketRow
              key={ticket.id}
              ticket={ticket}
              to={links.ticket(ticket.id) + ticketPageQuery(page)}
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
    // Side by side: the page is one screen high; the list and the messages scroll on their own.
    // Small screens do the same for an open ticket (useTicketScreen sets the height)
    <PageContainer
      className={cn(
        'group/ticket flex flex-col xl:h-svh xl:min-h-160 xl:gap-6 xl:py-6',
        hasTicket ? 'relative gap-3 bg-canvas py-3' : 'gap-6 py-10',
      )}
    >
      <title>Support – Start My Wedding</title>

      {/* Small screens: an open ticket has the page for itself */}
      {hasTicket && <h1 className="sr-only xl:hidden">Support ticket</h1>}
      <PromoBanner
        titleAs="h1"
        eyebrow="Support"
        {...(links.inVendor ? VENDOR_BANNER : COUPLE_BANNER)}
        actionSlot={
          <Button variant="secondary" leftIcon={<Plus />} onClick={() => setCreating(true)}>
            New ticket
          </Button>
        }
        className={cn('shrink-0', hasTicket && 'hidden xl:block')}
      />

      {creating && <NewTicketModal onClose={() => setCreating(false)} />}

      <div
        ref={contentRef}
        className={cn(
          'gap-6 xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-3 xl:grid-rows-1 xl:items-start',
          hasTicket ? 'flex min-h-0 flex-1 flex-col' : 'grid items-start',
        )}
      >
        <section
          aria-labelledby="ticket-list-heading"
          className={cn(
            'min-w-0 flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-5 xl:overflow-y-auto',
            hasTicket ? 'hidden xl:flex' : 'flex',
            // As high as the ticket next to it; alone (no tickets yet) only as high as its text
            showPanel ? 'xl:h-full' : 'xl:col-span-3 xl:max-h-full',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2
              id="ticket-list-heading"
              ref={headingRef}
              tabIndex={-1}
              className="scroll-mt-20 text-h3 text-fg outline-none"
            >
              My tickets
            </h2>
            {isPlaceholderData && <Loader size="sm" label="Updating tickets" showLabel />}
          </div>

          {/* The last refresh failed, so what's on screen can be old */}
          {tickets.isError && data && (
            <ListUpdateError
              message="Couldn't update your tickets."
              failures={tickets.errorUpdateCount}
              isRetrying={tickets.isFetching}
              onRetry={tickets.refetch}
              nextFocusRef={headingRef}
            />
          )}

          {list}
        </section>

        {showPanel && (
          <section
            ref={panelRef}
            tabIndex={-1}
            aria-label="Ticket"
            className={cn(
              'min-w-0 overflow-y-auto rounded-card border border-line-subtle bg-surface p-4 outline-none sm:p-5 xl:col-span-2 xl:block xl:h-full',
              // Fills the screen only with a reply box, so a closed ticket has no empty space
              hasTicket ? 'flex min-h-0 flex-col has-[form]:grow' : 'hidden',
            )}
          >
            <TicketPanel
              key={ticketId}
              ticketId={ticketId}
              backLink={<TicketBackLink to={links.list + ticketPageQuery(page)} place="support" />}
            />
          </section>
        )}
      </div>
    </PageContainer>
  )
}
