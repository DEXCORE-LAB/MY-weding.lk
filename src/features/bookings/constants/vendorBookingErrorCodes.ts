// ErrorResponse.code values from the vendor bookings API (SMW-133)
export const VENDOR_BOOKING_ERROR_CODES = {
  // accept / reject / cancel, 409: the booking's status changed (e.g. the couple cancelled)
  BOOKING_STATUS_CHANGE_NOT_ALLOWED: 'BOOKING_STATUS_CHANGE_NOT_ALLOWED',
  // accept, 400: the wedding date is before today in Sri Lanka
  WEDDING_DATE_PASSED: 'WEDDING_DATE_PASSED',
  // any /vendor/bookings call, 403: vendor not approved (e.g. suspended)
  VENDOR_NOT_APPROVED: 'VENDOR_NOT_APPROVED',
} as const
