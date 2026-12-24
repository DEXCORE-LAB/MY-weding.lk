import type { CoupleBooking } from '../types/coupleBooking'
import { canCancelBooking } from './coupleBookingForTask'

const nameList = new Intl.ListFormat('en-GB', { type: 'conjunction' })

const vendorNames = (bookings: CoupleBooking[]) =>
  nameList.format(new Set(bookings.map((booking) => booking.vendorBusinessName)))

// What a new wedding date does to the open requests; null = nothing to warn about.
// undefined = the bookings couldn't load, so warn in general
export function getDateChangeWarning(bookings: readonly CoupleBooking[] | undefined) {
  if (!bookings) {
    return "If you have open booking requests, your vendors will get the new date. Any vendor who already accepted will need to accept again."
  }
  // PENDING and ACCEPTED get the new date, the same ones that can still be cancelled
  const open = bookings.filter(canCancelBooking)
  if (open.length === 0) return null

  const accepted = open.filter((booking) => booking.status === 'ACCEPTED')
  const newDate = `You have open booking requests, so ${vendorNames(open)} will get the new date.`
  if (accepted.length === 0) return newDate
  return `${newDate} ${vendorNames(accepted)} already accepted, so they'll need to accept again.`
}
