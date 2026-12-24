import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { ROUTES } from '../../../constants/routes'
import { formatDate } from '../../tasks/utils/formatDate'
import { formatMoney } from '../../tasks/utils/formatMoney'
import { useCancelCoupleBooking } from '../hooks/useCancelCoupleBooking'
import type { CoupleBooking } from '../types/coupleBooking'
import { canCancelBooking, isOpenBooking } from '../utils/coupleBookingForTask'
import { COUPLE_BOOKING_LABELS } from '../constants/coupleBookingLabels'
import BookingStatusBadge from './BookingStatusBadge'

function statusText({ status, cancelledBy, vendorBusinessName }: CoupleBooking) {
  switch (status) {
    case 'PENDING':
      return `Waiting for ${vendorBusinessName} to accept or decline.`
    case 'ACCEPTED':
      return "The vendor accepted. Online payment isn't available yet."
    case 'CONFIRMED':
      return 'Your booking is confirmed.'
    case 'COMPLETED':
      return 'This booking is completed.'
    case 'REJECTED':
      return `${vendorBusinessName} declined this request.`
    case 'CANCELLED':
      return cancelledBy === 'VENDOR'
        ? `${vendorBusinessName} cancelled this booking.`
        : 'You cancelled this request.'
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-small text-fg-secondary">{label}</dt>
      <dd className="text-body font-medium break-words text-fg">{children}</dd>
    </div>
  )
}

type CoupleBookingCardProps = {
  booking: CoupleBooking
  // The task has no vendor now, so the couple can pick another one
  needsVendor: boolean
}

export default function CoupleBookingCard({ booking, needsVendor }: CoupleBookingCardProps) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const confirmed = useRef(false)
  const [confirming, setConfirming] = useState(false)
  const cancelBooking = useCancelCoupleBooking()
  const { packageName, vendorBusinessName } = booking
  const open = isOpenBooking(booking)

  // "Cancel request" is gone after it worked, so move the focus once the pop-up has closed
  useEffect(() => {
    if (confirming || !confirmed.current) return
    confirmed.current = false
    headingRef.current?.focus({ preventScroll: true })
  }, [confirming])

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className="text-h3 text-fg outline-none"
          >
            {open ? 'Booking' : 'Last booking'}
          </h2>
          <BookingStatusBadge status={booking.status} labels={COUPLE_BOOKING_LABELS} />
        </div>
        <p className="text-body break-words text-fg-secondary">
          {statusText(booking)}
          {!open && needsVendor && ' You can choose another vendor for this task.'}
        </p>
      </div>

      <dl className="grid gap-5 sm:grid-cols-2">
        <Field label="Package">{packageName}</Field>
        <Field label="Vendor">
          <Link
            to={ROUTES.coupleVendorDetail(booking.vendorId)}
            className="rounded-input text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
          >
            {vendorBusinessName}
          </Link>
        </Field>
        <Field label="Package price">{formatMoney(booking.price)}</Field>
        <Field label={`Advance (${booking.bookingFeePercent}%)`}>
          {formatMoney(booking.bookingFee)}
        </Field>
        <Field label="Wedding date">{formatDate(booking.weddingDate)}</Field>
      </dl>

      {canCancelBooking(booking) && (
        <Button variant="outline" onClick={() => setConfirming(true)} className="self-start">
          Cancel request
        </Button>
      )}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="danger"
        title="Cancel this request?"
        message={`Your request for "${packageName}" from ${vendorBusinessName} will be cancelled, and this task will need a vendor again.`}
        confirmLabel="Cancel request"
        cancelLabel="Keep it"
        onConfirm={async () => {
          await cancelBooking.mutateAsync(booking)
          confirmed.current = true
        }}
      />
    </section>
  )
}
