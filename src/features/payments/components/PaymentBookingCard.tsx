import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../constants/routes'
import BookingStatusBadge from '../../bookings/components/BookingStatusBadge'
import { COUPLE_BOOKING_LABELS } from '../../bookings/constants/coupleBookingLabels'
import type { CoupleBooking } from '../../bookings/types/coupleBooking'
import { formatDate } from '../../tasks/utils/formatDate'
import { formatMoney } from '../../tasks/utils/formatMoney'

const linkClasses =
  'rounded-input text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <dt className="text-body text-fg-secondary">{label}</dt>
      <dd className="text-body font-medium text-fg">{children}</dd>
    </div>
  )
}

// One accepted booking: what the booking fee is and what the vendor gets directly
export default function PaymentBookingCard({ booking }: { booking: CoupleBooking }) {
  const { status, taskId, vendorId, vendorBusinessName, packageName, weddingDate } = booking
  const { price, bookingFee } = booking

  return (
    <article className="flex h-full flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <h3 className="min-w-0 text-h4 break-words text-fg">
            <Link to={ROUTES.coupleVendorDetail(vendorId)} className={linkClasses}>
              {vendorBusinessName}
            </Link>
          </h3>
          <BookingStatusBadge status={status} labels={COUPLE_BOOKING_LABELS} />
        </div>
        <p className="text-body break-words text-fg-secondary">{packageName}</p>
      </div>

      <dl className="flex flex-col gap-3 border-t border-line-subtle pt-4">
        <Row label="Wedding date">{formatDate(weddingDate)}</Row>
        <Row label="Package price">{formatMoney(price)}</Row>
        <Row label="Rest, paid directly to the vendor">{formatMoney(price - bookingFee)}</Row>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line-subtle pt-3">
          <dt className="text-body font-semibold text-fg">Booking fee</dt>
          <dd className="text-h4 text-fg">{formatMoney(bookingFee)}</dd>
        </div>
      </dl>

      {/* No task = it was deleted after the request */}
      {taskId !== null && (
        <Link
          to={ROUTES.coupleTaskDetail(taskId)}
          className={`mt-auto self-start text-body font-medium ${linkClasses}`}
        >
          View task<span className="sr-only"> for {vendorBusinessName}</span>
        </Link>
      )}
    </article>
  )
}
