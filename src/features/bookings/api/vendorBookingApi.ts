import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type { VendorBooking, VendorBookingStatus } from '../types/vendorBooking'

// All calls: 403 VENDOR_NOT_APPROVED when the vendor isn't approved,
// 404 for an unknown id or another vendor's booking

// Newest first. status repeats in the URL (status=REJECTED&status=CANCELLED); none = all
export async function getVendorBookings(
  statuses: readonly VendorBookingStatus[],
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams()
  statuses.forEach((status) => params.append('status', status))
  params.set('page', String(page))
  params.set('size', String(size))
  const { data } = await api.get<PageResponse<VendorBooking>>('/vendor/bookings', {
    params,
    signal,
  })
  return data
}

export async function getVendorBooking(id: number, signal?: AbortSignal) {
  const { data } = await api.get<VendorBooking>(`/vendor/bookings/${id}`, { signal })
  return data
}

// PENDING only, else 409 BOOKING_STATUS_CHANGE_NOT_ALLOWED. 400 WEDDING_DATE_PASSED after the date
export async function acceptVendorBooking(id: number) {
  const { data } = await api.post<VendorBooking>(`/vendor/bookings/${id}/accept`)
  return data
}

// PENDING only, else 409 BOOKING_STATUS_CHANGE_NOT_ALLOWED
export async function rejectVendorBooking(id: number) {
  const { data } = await api.post<VendorBooking>(`/vendor/bookings/${id}/reject`)
  return data
}

// PENDING or ACCEPTED, else 409 BOOKING_STATUS_CHANGE_NOT_ALLOWED
export async function cancelVendorBooking(id: number) {
  const { data } = await api.post<VendorBooking>(`/vendor/bookings/${id}/cancel`)
  return data
}
