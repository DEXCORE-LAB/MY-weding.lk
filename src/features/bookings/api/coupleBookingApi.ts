import { api } from '../../../lib/axios'
import type { CoupleBooking, CoupleBookingRequest } from '../types/coupleBooking'

// Sends the request and moves the task to AWAITING_VENDOR
export async function requestCoupleBooking(body: CoupleBookingRequest) {
  const { data } = await api.post<CoupleBooking>('/couple/bookings', body)
  return data
}
