// A booking as the vendor sees it (backend VendorBookingResponse, SMW-133)

export type VendorBookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  // Set only by payment (Sprint 4)
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'

export type VendorBookingParty = 'COUPLE' | 'VENDOR'

// Either name can be null; the whole object is null for older accounts or a deleted couple
export type VendorBookingCoupleNames = {
  brideName: string | null
  groomName: string | null
}

export type VendorBooking = {
  id: number
  status: VendorBookingStatus
  packageId: number
  // Copied when the couple sent the request, so later package edits don't change them
  packageName: string
  packageDescription: string | null
  price: number
  // 10 to 20
  bookingFeePercent: number
  bookingFee: number
  categoryCode: string
  // yyyy-mm-dd; follows the couple's wedding date while the booking is open
  weddingDate: string
  coupleNames: VendorBookingCoupleNames | null
  cancelledBy: VendorBookingParty | null
  // ISO instants
  requestedAt: string
  respondedAt: string | null
  cancelledAt: string | null
  updatedAt: string
}

export type VendorBookingAction = 'accept' | 'reject' | 'cancel'
