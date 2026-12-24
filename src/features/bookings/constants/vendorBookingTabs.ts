import type { VendorBookingStatus } from '../types/vendorBooking'

export type VendorBookingTab = 'pending' | 'accepted' | 'closed'

// Tab order on the page and the statuses each one asks for.
// CONFIRMED and COMPLETED come with payments (Sprint 4)
export const VENDOR_BOOKING_TABS: readonly {
  value: VendorBookingTab
  label: string
  statuses: readonly VendorBookingStatus[]
}[] = [
  { value: 'pending', label: 'Pending', statuses: ['PENDING'] },
  { value: 'accepted', label: 'Accepted', statuses: ['ACCEPTED'] },
  { value: 'closed', label: 'Closed', statuses: ['REJECTED', 'CANCELLED'] },
]

export const VENDOR_BOOKINGS_PAGE_SIZE = 20

export function isVendorBookingTab(value: string | null): value is VendorBookingTab {
  return VENDOR_BOOKING_TABS.some((tab) => tab.value === value)
}

export function vendorBookingTabStatuses(tab: VendorBookingTab) {
  return VENDOR_BOOKING_TABS.find((item) => item.value === tab)?.statuses ?? []
}

// URL search for a tab and page (0-based). Pending and page 1 are the defaults, so left out
export function vendorBookingsSearch(tab: VendorBookingTab, page = 0) {
  const params = new URLSearchParams()
  if (tab !== 'pending') params.set('tab', tab)
  if (page > 0) params.set('page', String(page + 1))
  const search = params.toString()
  return search ? `?${search}` : ''
}
