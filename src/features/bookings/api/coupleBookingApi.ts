import { api } from '../../../lib/axios'
import type { CoupleBooking, CoupleBookingRequest } from '../types/coupleBooking'

// Every status, newest first
export async function getCoupleBookings(signal?: AbortSignal) {
  const { data } = await api.get<CoupleBooking[]>('/couple/bookings', { signal })
  return data
}

// Sends the request and moves the task to AWAITING_VENDOR
export async function requestCoupleBooking(body: CoupleBookingRequest) {
  const { data } = await api.post<CoupleBooking>('/couple/bookings', body)
  return data
}

// PENDING or ACCEPTED only, else 409. The task needs a vendor again afterwards
export async function cancelCoupleBooking(id: number) {
  const { data } = await api.post<CoupleBooking>(`/couple/bookings/${id}/cancel`)
  return data
}
