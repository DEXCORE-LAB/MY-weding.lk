// ErrorResponse.code values from the backend auth API (see the backend README, "API error codes")
export const AUTH_ERROR_CODES = {
  // verify-email, 400: wrong, expired or missing code, or unknown email (one code on purpose)
  VERIFICATION_CODE_INVALID: 'VERIFICATION_CODE_INVALID',
  // verify-email, 400: too many tries, only a new code helps
  VERIFICATION_CODE_LOCKED: 'VERIFICATION_CODE_LOCKED',
  // resend-verification, 429 + Retry-After
  RESEND_COOLDOWN: 'RESEND_COOLDOWN',
  // register/vendor, 429 + Retry-After
  VENDOR_REAPPLY_COOLDOWN: 'VENDOR_REAPPLY_COOLDOWN',
  // register/vendor, 409
  VENDOR_APPLICATION_UNDER_REVIEW: 'VENDOR_APPLICATION_UNDER_REVIEW',
  // login and refresh, 403
  VENDOR_REGISTRATION_INCOMPLETE: 'VENDOR_REGISTRATION_INCOMPLETE',
  VENDOR_PENDING_REVIEW: 'VENDOR_PENDING_REVIEW',
  VENDOR_REJECTED: 'VENDOR_REJECTED',
} as const

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES]
