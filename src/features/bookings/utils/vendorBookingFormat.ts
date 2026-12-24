import { formatPrice } from '../../../utils/formatPrice'
import type { VendorBooking, VendorBookingCoupleNames } from '../types/vendorBooking'

const COLOMBO = 'Asia/Colombo'

// en-CA gives yyyy-mm-dd, the same shape as weddingDate
const colomboDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: COLOMBO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// "Fri, 12 Mar 2027"; weddingDate has no time, so it's read as UTC to keep the same day
const weddingDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

// "24 Dec 2026" for requested / answered / cancelled times, in Sri Lanka time
const eventDay = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: COLOMBO,
})

const withCents = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// Today in Sri Lanka as yyyy-mm-dd, whatever time zone the browser is in
export function sriLankaToday(now = new Date()) {
  return colomboDay.format(now)
}

// Same rule as the backend: passed when the date is before today in Sri Lanka
export function isWeddingDatePassed(weddingDate: string, now = new Date()) {
  return weddingDate < sriLankaToday(now)
}

export function formatWeddingDate(weddingDate: string) {
  const [year, month, day] = weddingDate.split('-').map(Number)
  if (!year || !month || !day) return weddingDate
  return weddingDay.format(new Date(Date.UTC(year, month - 1, day)))
}

export function formatBookingDay(instant: string) {
  const date = new Date(instant)
  return Number.isNaN(date.getTime()) ? instant : eventDay.format(date)
}

// "LKR 150,000", or "LKR 15,000.50" when there are cents (the fee is rounded to cents)
export function formatBookingMoney(amount: number) {
  return Number.isInteger(amount) ? formatPrice(amount) : `LKR ${withCents.format(amount)}`
}

// "Nimali & Kasun", one name if only one is set, null when there are none
export function coupleDisplayName(names: VendorBookingCoupleNames | null) {
  const parts = [names?.brideName?.trim(), names?.groomName?.trim()].filter(Boolean)
  return parts.length > 0 ? parts.join(' & ') : null
}

// What to tell the vendor after a 409, from the booking as it is now
export function changedBookingMessage(booking: VendorBooking | null) {
  if (booking?.status === 'CANCELLED') {
    return booking.cancelledBy === 'COUPLE'
      ? 'The couple cancelled this request.'
      : 'This booking was already cancelled.'
  }
  if (booking?.status === 'ACCEPTED') return 'This request was already accepted.'
  if (booking?.status === 'REJECTED') return 'This request was already rejected.'
  return 'This booking was changed in the meantime.'
}
