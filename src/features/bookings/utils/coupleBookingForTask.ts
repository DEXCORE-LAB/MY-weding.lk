import type { CoupleBooking } from '../types/coupleBooking'

export function isOpenBooking({ status }: CoupleBooking) {
  return status === 'PENDING' || status === 'ACCEPTED' || status === 'CONFIRMED'
}

// Free cancel before payment only
export function canCancelBooking({ status }: CoupleBooking) {
  return status === 'PENDING' || status === 'ACCEPTED'
}

// A task can have several old bookings: the open one, else the newest (LP).
// The API sends the newest first
export function findBookingForTask(bookings: readonly CoupleBooking[], taskId: number) {
  const own = bookings.filter((booking) => booking.taskId === taskId)
  return own.find(isOpenBooking) ?? own[0]
}
