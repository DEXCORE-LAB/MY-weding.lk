import { Link } from 'react-router'
import { ROUTES } from '../../../constants/routes'
import BookingStatusBadge from '../../bookings/components/BookingStatusBadge'
import { COUPLE_BOOKING_LABELS } from '../../bookings/constants/coupleBookingLabels'
import type { CoupleBooking } from '../../bookings/types/coupleBooking'
import { isOpenBooking } from '../../bookings/utils/coupleBookingForTask'
import { formatMoney } from '../utils/formatMoney'
import { overviewRowClasses } from './overviewRowClasses'

// Declined and cancelled ones stay on their task page
export default function OverviewBookings({ bookings }: { bookings: CoupleBooking[] }) {
  const open = bookings.filter(isOpenBooking)
  if (open.length === 0) {
    return (
      <p className="text-body text-fg-secondary">
        No open bookings. Find a vendor and send your first request.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {open.map(({ id, taskId, vendorId, vendorBusinessName, packageName, price, status }) => (
        <li key={id}>
          <Link
            to={
              taskId === null
                ? ROUTES.coupleVendorDetail(vendorId)
                : ROUTES.coupleTaskDetail(taskId)
            }
            className={overviewRowClasses}
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body font-semibold break-words text-fg">
                {vendorBusinessName}
              </span>
              <span className="text-small break-words text-fg-secondary">
                {packageName} · {formatMoney(price)}
              </span>
            </span>
            <span className="flex shrink-0">
              <BookingStatusBadge status={status} labels={COUPLE_BOOKING_LABELS} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
