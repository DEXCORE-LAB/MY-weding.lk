import { useRef } from 'react'
import { Info, Wallet } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import ListUpdateError from '../../../components/ui/ListUpdateError'
import PromoBanner from '../../../components/ui/PromoBanner'
import { ROUTES } from '../../../constants/routes'
import { useCoupleBookings } from '../../bookings/hooks/useCoupleBookings'
import type { CoupleBooking } from '../../bookings/types/coupleBooking'
import { daysUntil } from '../../tasks/utils/sriLankaDate'
import PaymentBookingCard from '../components/PaymentBookingCard'
import PaymentBookingsSkeleton from '../components/PaymentBookingsSkeleton'

// Accepted and the wedding is today or later (Sri Lanka date)
function isToPay({ status, weddingDate }: CoupleBooking) {
  return status === 'ACCEPTED' && daysUntil(weddingDate) >= 0
}

// /couple/payments (SMW-136). Shows the fees only: there's no online payment yet
export default function PaymentsPage() {
  // The API sends every booking at once, so there are no more pages to load
  const bookings = useCoupleBookings()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const toPay = bookings.data?.filter(isToPay)

  let content
  if (toPay && toPay.length > 0) {
    content = (
      <>
        <p className="flex items-start gap-3 rounded-card-sm bg-soft p-4 text-body text-fg">
          <Info className="mt-0.5 size-4.5 shrink-0 text-fg-brand" aria-hidden="true" />
          <span>
            Online payment isn&apos;t available yet. A booking is confirmed only after its booking fee
            is paid here.
          </span>
        </p>
        <ul className="grid gap-4 xl:grid-cols-2">
          {toPay.map((booking) => (
            <li key={booking.id} className="min-w-0">
              <PaymentBookingCard booking={booking} />
            </li>
          ))}
        </ul>
      </>
    )
  } else if (toPay) {
    content = (
      <EmptyState
        icon={Wallet}
        title="Nothing to pay yet"
        description="When a vendor accepts your booking request, its booking fee shows here."
        titleAs="h3"
        actionSlot={<ButtonLink to={ROUTES.COUPLE_VENDORS}>Find vendors</ButtonLink>}
      />
    )
  } else if (bookings.isError) {
    content = (
      <ErrorState
        title="Couldn't load your bookings"
        titleAs="h3"
        error={bookings.error}
        onRetry={bookings.refetch}
        isRetrying={bookings.isFetching}
      />
    )
  } else {
    content = <PaymentBookingsSkeleton />
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <PromoBanner
        titleAs="h1"
        eyebrow="Payments"
        title="Your booking fees"
        description="See the booking fee for each vendor who accepted your request."
      />

      <section aria-labelledby="payments-heading" className="flex flex-col gap-4">
        <h2
          id="payments-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 text-fg outline-none"
        >
          Accepted bookings
        </h2>
        {/* Loaded before, but the last refresh failed: keep the old list */}
        {bookings.isError && bookings.data && (
          <ListUpdateError
            message="Couldn't update your bookings, so this list may be old."
            failures={bookings.errorUpdateCount}
            isRetrying={bookings.isFetching}
            onRetry={bookings.refetch}
            nextFocusRef={headingRef}
          />
        )}
        {content}
      </section>
    </PageContainer>
  )
}
