import { useEffect, useRef, useState } from 'react'
import { CalendarCheck, CircleCheck, ShieldAlert } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import VendorBookingCard from '../components/VendorBookingCard'
import VendorBookingTabs from '../components/VendorBookingTabs'
import VendorBookingsSkeleton from '../components/VendorBookingsSkeleton'
import { VENDOR_BOOKING_ERROR_CODES } from '../constants/vendorBookingErrorCodes'
import {
  isVendorBookingTab,
  vendorBookingsSearch,
  type VendorBookingTab,
} from '../constants/vendorBookingTabs'
import {
  useLoadVendorBooking,
  useVendorBookingAction,
  type VendorBookingOutcome,
} from '../hooks/useVendorBookingActions'
import { useVendorBookingCount } from '../hooks/useVendorBookingCount'
import { useVendorBookings } from '../hooks/useVendorBookings'
import { vendorBookingKeys } from '../hooks/vendorBookingKeys'
import type { VendorBooking, VendorBookingAction } from '../types/vendorBooking'
import {
  changedBookingMessage,
  coupleDisplayName,
  formatWeddingDate,
  isWeddingDatePassed,
} from '../utils/vendorBookingFormat'

const HEADINGS: Record<VendorBookingTab, string> = {
  pending: 'Pending requests',
  accepted: 'Accepted bookings',
  closed: 'Rejected and cancelled',
}

const EMPTY: Record<VendorBookingTab, { title: string; description?: string }> = {
  pending: {
    title: 'No new requests',
    description: 'When a couple requests one of your packages, it shows here.',
  },
  accepted: { title: 'No accepted bookings yet' },
  closed: { title: 'No rejected or cancelled bookings' },
}

const DATE_PASSED_MESSAGE = "The wedding date has passed, so this request can't be accepted."
const GONE_MESSAGE = "This booking isn't available any more."
const NOT_APPROVED_MESSAGE = "Your vendor account isn't approved right now."

type Confirming = { action: VendorBookingAction; booking: VendorBooking }

// Text for the confirm pop-up
function confirmProps({ action, booking }: Confirming) {
  if (action === 'accept') {
    return {
      title: 'Accept this request?',
      message:
        `Wedding date: ${formatWeddingDate(booking.weddingDate)}. Package: ${booking.packageName}. ` +
        "Accepting doesn't block your date. The booking is confirmed when the couple pays the booking fee.",
      confirmLabel: 'Accept',
      variant: 'default' as const,
    }
  }
  if (action === 'reject') {
    return {
      title: 'Reject this request?',
      message: "The couple can then choose another vendor. This can't be undone.",
      confirmLabel: 'Reject request',
      variant: 'danger' as const,
    }
  }
  return {
    title: 'Cancel this booking?',
    message: "The couple's task becomes free again, so they can choose another vendor. This can't be undone.",
    confirmLabel: 'Cancel booking',
    cancelLabel: 'Keep booking',
    variant: 'danger' as const,
  }
}

// ?tab= (pending when missing or unknown) and ?page= (1-based in the URL, 0-based here)
function readParams(params: URLSearchParams) {
  const rawTab = params.get('tab')
  const tab: VendorBookingTab = isVendorBookingTab(rawTab) ? rawTab : 'pending'
  const rawPage = params.get('page') ?? ''
  const page = /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) - 1 : 0
  return { tab, page }
}

// /vendor/bookings (SMW-133)
export default function VendorBookingsPage() {
  const [searchParams] = useSearchParams()
  const { tab, page } = readParams(searchParams)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const onPendingTab = tab === 'pending'
  const list = useVendorBookings(tab, page)
  // On the Pending tab the list's total is the count, so no second request there
  const count = useVendorBookingCount(!onPendingTab)
  const action = useVendorBookingAction()
  const loadBooking = useLoadVendorBooking()

  const [confirming, setConfirming] = useState<Confirming | null>(null)
  // Kept apart from `confirming`, so the text stays while the pop-up closes
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [checkingId, setCheckingId] = useState<number | null>(null)

  const headingRef = useRef<HTMLHeadingElement>(null)
  // Set when a card is about to leave the list; focus the heading once it has
  const focusAfterUpdate = useRef(false)

  const { data } = list
  const notApproved = getErrorCode(list.error) === VENDOR_BOOKING_ERROR_CODES.VENDOR_NOT_APPROVED

  // Pending tab: the list's total. Other tabs: the count request (hidden if it fails)
  const pendingCount = onPendingTab
    ? list.isPlaceholderData ? count.data : data?.totalElements
    : count.data

  // Keep the cached count in step with the Pending list, so the other tabs show it too
  useEffect(() => {
    if (!onPendingTab || !data || list.isPlaceholderData) return
    queryClient.setQueryData(vendorBookingKeys.pendingCount(), data)
  }, [onPendingTab, data, list.isPlaceholderData, queryClient])

  // Other tabs: each time the list starts loading, load the count too, unless it already is
  const listWasFetching = useRef(false)
  const { isFetching: countFetching, refetch: refetchCount } = count
  useEffect(() => {
    const started = list.isFetching && !listWasFetching.current
    listWasFetching.current = list.isFetching
    if (started && !onPendingTab && !countFetching) void refetchCount()
  }, [list.isFetching, onPendingTab, countFetching, refetchCount])

  // An effect runs after the pop-up gives the focus back, so the heading wins
  useEffect(() => {
    if (!focusAfterUpdate.current) return
    focusAfterUpdate.current = false
    headingRef.current?.focus({ preventScroll: true })
  }, [data])

  // The last booking on a later page was handled (or the URL page is past the end):
  // go to the last page that still has bookings, never an empty one
  useEffect(() => {
    if (!data || list.isPlaceholderData || data.content.length > 0 || page === 0) return
    const lastPage = Math.max(0, data.totalPages - 1)
    if (lastPage < page) {
      void navigate({ search: vendorBookingsSearch(tab, lastPage) }, { replace: true })
    }
  }, [data, list.isPlaceholderData, page, tab, navigate])

  const reloadAll = () => {
    focusAfterUpdate.current = true
    return queryClient.invalidateQueries({ queryKey: vendorBookingKeys.all })
  }

  const openConfirm = (next: Confirming) => {
    setConfirming(next)
    setConfirmOpen(true)
  }

  // Accept loads the booking again first, so the pop-up shows the date as it is now (LP)
  const checkThenAccept = async (booking: VendorBooking) => {
    setCheckingId(booking.id)
    try {
      const fresh = await loadBooking(booking.id)
      if (fresh.status !== 'PENDING') {
        notify.info(changedBookingMessage(fresh))
        void reloadAll()
      } else if (isWeddingDatePassed(fresh.weddingDate)) {
        notify.info(DATE_PASSED_MESSAGE)
        void reloadAll()
      } else {
        openConfirm({ action: 'accept', booking: fresh })
      }
    } catch (error) {
      if (getErrorStatus(error) === 404) {
        notify.error(GONE_MESSAGE)
        void reloadAll()
      } else if (getErrorCode(error) === VENDOR_BOOKING_ERROR_CODES.VENDOR_NOT_APPROVED) {
        notify.error(NOT_APPROVED_MESSAGE)
        void reloadAll()
      } else {
        notify.error(error, "Couldn't load this booking. Please try again.")
      }
    } finally {
      setCheckingId(null)
    }
  }

  const onAction = (booking: VendorBooking, next: VendorBookingAction) => {
    if (checkingId !== null || action.isPending) return
    if (next === 'accept') void checkThenAccept(booking)
    else openConfirm({ action: next, booking })
  }

  const report = (outcome: VendorBookingOutcome, { action: done, booking }: Confirming) => {
    if (outcome.kind === 'done') {
      const who = coupleDisplayName(booking.coupleNames)
      const from = who ? ` from ${who}` : ''
      if (done === 'accept' && outcome.booking.weddingDate !== booking.weddingDate) {
        // The couple changed the date between the pop-up and the click
        notify.info(
          `The couple changed the wedding date to ${formatWeddingDate(outcome.booking.weddingDate)}. ` +
            "You accepted the new date. You can cancel the booking if that date doesn't work.",
        )
      } else if (done === 'accept') notify.success(`Request${from} accepted.`)
      else if (done === 'reject') notify.success(`Request${from} rejected.`)
      else notify.success('Booking cancelled.')
    } else if (outcome.kind === 'changed') notify.info(changedBookingMessage(outcome.booking))
    else if (outcome.kind === 'gone') notify.error(GONE_MESSAGE)
    else if (outcome.kind === 'date-passed') notify.error(DATE_PASSED_MESSAGE)
    else notify.error(NOT_APPROVED_MESSAGE)
  }

  // Throws on unexpected errors, so ConfirmModal stays open and shows them
  const onConfirm = async () => {
    if (!confirming || action.isPending) return
    focusAfterUpdate.current = true
    try {
      const outcome = await action.mutateAsync({ action: confirming.action, id: confirming.booking.id })
      report(outcome, confirming)
    } catch (error) {
      focusAfterUpdate.current = false
      throw error
    }
  }

  const goToPage = (next: number) => {
    focusAfterUpdate.current = true
    void navigate({ search: vendorBookingsSearch(tab, next) })
  }

  let content
  // First: it also wins over an older list still in the cache
  if (notApproved) {
    content = (
      <EmptyState
        icon={ShieldAlert}
        title="Your vendor account isn't approved right now"
        description="You can't manage bookings until it is. Contact us if you think this is a mistake."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else {
    let body
    if (list.isPending) {
      body = <VendorBookingsSkeleton />
    } else if (!data) {
      body = (
        <ErrorState
          title="We couldn't load your bookings"
          error={list.error}
          onRetry={list.refetch}
          isRetrying={list.isFetching}
          titleAs="h3"
        />
      )
    } else if (data.content.length === 0) {
      body = (
        // A later page that just emptied moves back (effect above), so no empty state for it
        page === 0 ? (
          <EmptyState icon={CalendarCheck} titleAs="h3" {...EMPTY[tab]} />
        ) : (
          <VendorBookingsSkeleton />
        )
      )
    } else {
      const busy = checkingId !== null || action.isPending
      body = (
        <>
          <ul className="grid gap-4 lg:grid-cols-2">
            {data.content.map((booking) => (
              <li key={booking.id}>
                <VendorBookingCard
                  booking={booking}
                  onAction={(next) => onAction(booking, next)}
                  checking={checkingId === booking.id}
                  disabled={busy}
                />
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={goToPage} />
        </>
      )
    }

    content = (
      <section aria-labelledby="vendor-bookings-heading" className="flex flex-col gap-4">
        {/* No number on Pending when the count can't be loaded; the list still shows */}
        <VendorBookingTabs current={tab} pendingCount={pendingCount} />
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="vendor-bookings-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-h3 text-fg outline-none"
          >
            {HEADINGS[tab]}
          </h2>
          {list.isPlaceholderData && <Loader size="sm" label="Updating bookings" />}
        </div>
        {list.isError && data && (
          <FormAlert>Couldn&apos;t update your bookings, so this list may be old.</FormAlert>
        )}
        {body}
      </section>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">Bookings</h1>
        <p className="text-body text-fg-secondary">Booking requests from couples for your packages.</p>
      </header>
      {content}

      {confirming && (
        <ConfirmModal
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          icon={confirming.action === 'accept' ? CircleCheck : undefined}
          onConfirm={onConfirm}
          {...confirmProps(confirming)}
        />
      )}
    </PageContainer>
  )
}
