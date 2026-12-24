import { CalendarHeart, Check, X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import type { VendorBooking, VendorBookingAction } from '../types/vendorBooking'
import {
  coupleDisplayName,
  formatBookingDay,
  formatBookingMoney,
  formatWeddingDate,
  isWeddingDatePassed,
} from '../utils/vendorBookingFormat'
import BookingStatusBadge from './BookingStatusBadge'

type VendorBookingCardProps = {
  booking: VendorBooking
  onAction: (action: VendorBookingAction) => void
  // Accept is loading the booking again before its pop-up opens
  checking: boolean
  // Another booking's action is running
  disabled: boolean
}

// What happened after the request, one line
function historyText(booking: VendorBooking) {
  const { status, respondedAt, cancelledAt, cancelledBy } = booking
  if (status === 'CANCELLED' && cancelledAt) {
    const who = cancelledBy === 'COUPLE' ? 'by the couple' : 'by you'
    return `Cancelled ${who} on ${formatBookingDay(cancelledAt)}`
  }
  if (status === 'ACCEPTED' && respondedAt) return `Accepted on ${formatBookingDay(respondedAt)}`
  if (status === 'REJECTED' && respondedAt) return `Rejected on ${formatBookingDay(respondedAt)}`
  return null
}

// One booking request on the vendor's bookings page
export default function VendorBookingCard({
  booking,
  onAction,
  checking,
  disabled,
}: VendorBookingCardProps) {
  const { status, weddingDate, packageName, packageDescription, price } = booking
  const coupleName = coupleDisplayName(booking.coupleNames)
  // Only matters while the booking is still open
  const open = status === 'PENDING' || status === 'ACCEPTED'
  const datePassed = open && isWeddingDatePassed(weddingDate)
  const history = historyText(booking)
  // Buttons say whose booking it is for screen readers
  const forWhom = <span className="sr-only"> for {coupleName ?? packageName}</span>

  return (
    <article className="flex h-full flex-col gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-h4 text-fg">
          {coupleName ?? <span className="font-medium text-fg-secondary">Names not added yet</span>}
        </h3>
        <BookingStatusBadge status={status} />
      </div>

      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body text-fg">
        <CalendarHeart className="size-4 shrink-0 text-fg-brand" aria-hidden="true" />
        <span>
          <span className="sr-only">Wedding date: </span>
          {formatWeddingDate(weddingDate)}
        </span>
        {datePassed && (
          <span className="rounded-pill bg-warning-bg px-2 py-0.5 text-small font-medium text-fg">
            Wedding date passed
          </span>
        )}
      </p>

      <div>
        <p className="text-body font-medium text-fg">{packageName}</p>
        {packageDescription && (
          <p className="mt-0.5 line-clamp-2 text-small text-fg-secondary">{packageDescription}</p>
        )}
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-fg-secondary">Price</dt>
        <dd className="text-fg">{formatBookingMoney(price)}</dd>
        <dt className="text-fg-secondary">Booking fee</dt>
        <dd className="text-fg">
          {formatBookingMoney(booking.bookingFee)} ({booking.bookingFeePercent}%)
        </dd>
      </dl>

      <div className="text-small text-fg-secondary">
        <p>Requested on {formatBookingDay(booking.requestedAt)}</p>
        {history && <p>{history}</p>}
      </div>

      {status === 'PENDING' && (
        <div className="mt-auto flex flex-col gap-2 border-t border-line-subtle pt-4">
          {datePassed && (
            <p className="text-small text-fg-secondary">
              The wedding date has passed, so this request can&apos;t be accepted.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {!datePassed && (
              <Button
                leftIcon={<Check />}
                isLoading={checking}
                disabled={disabled || checking}
                onClick={() => onAction('accept')}
              >
                {checking ? 'Checking…' : 'Accept'}
                {forWhom}
              </Button>
            )}
            <Button
              variant="outline"
              leftIcon={<X />}
              disabled={disabled || checking}
              onClick={() => onAction('reject')}
            >
              Reject
              {forWhom}
            </Button>
          </div>
        </div>
      )}

      {status === 'ACCEPTED' && (
        <div className="mt-auto flex flex-wrap gap-2 border-t border-line-subtle pt-4">
          <Button
            variant="outline"
            leftIcon={<X />}
            disabled={disabled}
            onClick={() => onAction('cancel')}
          >
            Cancel booking
            {forWhom}
          </Button>
        </div>
      )}
    </article>
  )
}
