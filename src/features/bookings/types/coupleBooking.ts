// Shapes from the couple booking API (SMW-133)

export type CoupleBookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'

// Package, price, vendor and date are copies from when the request was sent
export type CoupleBooking = {
  id: number
  status: CoupleBookingStatus
  // null = the task was deleted later
  taskId: number | null
  packageId: number
  packageName: string
  packageDescription: string | null
  price: number
  bookingFeePercent: number
  bookingFee: number
  vendorId: number
  vendorBusinessName: string
  categoryCode: string
  // yyyy-mm-dd
  weddingDate: string
  cancelledBy: 'COUPLE' | 'VENDOR' | null
  // ISO date-times
  requestedAt: string
  respondedAt: string | null
  cancelledAt: string | null
  updatedAt: string
}

export type CoupleBookingRequest = {
  taskId: number
  packageId: number
}
