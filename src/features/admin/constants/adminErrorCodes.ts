// ErrorResponse.code values from the backend admin vendor-applications API (SMW-105)
export const ADMIN_ERROR_CODES = {
  // approve / reject, 409: already reviewed, maybe by another admin a moment ago
  APPLICATION_ALREADY_REVIEWED: 'APPLICATION_ALREADY_REVIEWED',
  // approve / reject, 409: the vendor or account isn't waiting for a review; nothing changed
  VENDOR_STATUS_CONFLICT: 'VENDOR_STATUS_CONFLICT',
} as const

export type AdminErrorCode = (typeof ADMIN_ERROR_CODES)[keyof typeof ADMIN_ERROR_CODES]
