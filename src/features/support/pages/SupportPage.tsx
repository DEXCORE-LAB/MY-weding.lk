import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LifeBuoy, Plus } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import NewTicketModal from '../components/NewTicketModal'
import TicketListSkeleton from '../components/TicketListSkeleton'
import TicketRow from '../components/TicketRow'
import { useSupportRoutes } from '../hooks/useSupportRoutes'
import { useSupportTickets } from '../hooks/useSupportTickets'
import { parseTicketPage, ticketPageQuery } from '../utils/ticketPage'

const PAGE_SIZE = 10

// /couple/support and /vendor/support (SMW-138)
export default function SupportPage() {
  const links = useSupportRoutes()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const page = parseTicketPage(searchParams)
  const tickets = useSupportTickets({ page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = tickets
  const [creating, setCreating] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // A page past the end (old link): go to the last page instead
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPastEnd = data !== undefined && !isPlaceholderData && page > lastPage
  useEffect(() => {
    if (isPastEnd) navigate(links.list + ticketPageQuery(lastPage), { replace: true })
  }, [isPastEnd, lastPage, links.list, navigate])

  const changePage = (nextPage: number) => {
    navigate(links.list + ticketPageQuery(nextPage), { preventScrollReset: true })
    // Bring keyboard and screen reader users to the new results too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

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
            // The page goes along in the URL, so "Back to support" returns to it
            <TicketRow
              key={ticket.id}
              ticket={ticket}
              to={links.ticket(ticket.id) + ticketPageQuery(page)}
            />
          ))}
        </ul>
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="mt-4"
        />
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>Support – Start My Wedding</title>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2 text-fg">Support</h1>
          <p className="text-body text-fg-secondary">
            Ask the Start My Wedding team for help and follow every reply in one place.
          </p>
        </div>
        <Button className="shrink-0 self-start" leftIcon={<Plus />} onClick={() => setCreating(true)}>
          New ticket
        </Button>
      </header>

      {creating && <NewTicketModal onClose={() => setCreating(false)} />}

      <section aria-labelledby="ticket-list-heading" className="flex flex-col gap-4">
        <div className="flex min-h-9 items-center justify-between gap-3">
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
    </PageContainer>
  )
}
