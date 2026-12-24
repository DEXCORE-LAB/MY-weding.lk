import type { CoupleBookingStatus } from '../types/coupleBooking'

// Couples see other words than vendors for these two (LP)
export const COUPLE_BOOKING_LABELS: Partial<Record<CoupleBookingStatus, string>> = {
  PENDING: 'Awaiting vendor',
  REJECTED: 'Declined',
}
