import Skeleton from '../../../components/ui/Skeleton'
import OptionsLoadError from '../../tasks/components/OptionsLoadError'
import type { Task } from '../../tasks/types/task'
import { useCoupleBookings } from '../hooks/useCoupleBookings'
import { findBookingForTask } from '../utils/coupleBookingForTask'
import CoupleBookingCard from './CoupleBookingCard'

// The task's booking on its details page; nothing if it never had one
export default function CoupleTaskBooking({ task }: { task: Task }) {
  const bookings = useCoupleBookings()
  const booking = bookings.data && findBookingForTask(bookings.data, task.id)

  if (booking) {
    // The key resets the pop-up if a newer booking takes over
    return (
      <CoupleBookingCard
        key={booking.id}
        booking={booking}
        needsVendor={task.status === 'NO_VENDOR'}
      />
    )
  }

  // Only tasks for a vendor can have a booking
  if (task.vendorCategoryId === null || bookings.data) return null
  if (bookings.isError) {
    return (
      <div className="rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
        <OptionsLoadError
          message="Couldn't load this task's booking."
          onRetry={() => bookings.refetch()}
          isRetrying={bookings.isFetching}
        />
      </div>
    )
  }
  // No jump on tasks that have no booking
  if (task.selectedVendorPackageId === null) return null
  return (
    <div role="status">
      <span className="sr-only">Loading the booking</span>
      <Skeleton className="h-64 w-full rounded-card" />
    </div>
  )
}
