// ErrorResponse.code values from the backend auth API (see the backend README, "API error codes")
export const AUTH_ERROR_CODES = {
  // verify-email, 400: wrong, expired or missing code, or unknown email (one code on purpose)
  VERIFICATION_CODE_INVALID: 'VERIFICATION_CODE_INVALID',
  // verify-email, 400: too many tries, only a new code helps
  VERIFICATION_CODE_LOCKED: 'VERIFICATION_CODE_LOCKED',
  // resend-verification, 429 + Retry-After
  RESEND_COOLDOWN: 'RESEND_COOLDOWN',
  // the 7 public auth POSTs (login, register x2, verify, resend, forgot, reset), 429 +
  // Retry-After (may be missing; can be up to a day). Per IP or per email: we can't tell which
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  // send-phone-code (proposed, SMW-94; not on the backend yet): 429 + Retry-After, 503
  SMS_RESEND_COOLDOWN: 'SMS_RESEND_COOLDOWN',
  SMS_DAILY_LIMIT: 'SMS_DAILY_LIMIT',
  SMS_UNAVAILABLE: 'SMS_UNAVAILABLE',
  // register/vendor, 429 + Retry-After
  VENDOR_REAPPLY_COOLDOWN: 'VENDOR_REAPPLY_COOLDOWN',
  // register/vendor, 409
  VENDOR_APPLICATION_UNDER_REVIEW: 'VENDOR_APPLICATION_UNDER_REVIEW',
  // login and refresh, 403: a couple who hasn't entered the email code yet (SMW-94)
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  // login and refresh, 403
  VENDOR_REGISTRATION_INCOMPLETE: 'VENDOR_REGISTRATION_INCOMPLETE',
  VENDOR_PENDING_REVIEW: 'VENDOR_PENDING_REVIEW',
  VENDOR_REJECTED: 'VENDOR_REJECTED',
  // vendor-applications, 401: token missing, expired, used, or the account can't apply
  APPLICATION_TOKEN_INVALID: 'APPLICATION_TOKEN_INVALID',
  // vendor-applications, 409: already has a pending, approved or suspended profile
  VENDOR_APPLICATION_NOT_ALLOWED: 'VENDOR_APPLICATION_NOT_ALLOWED',
  // any upload, 413: proof PDF over 10 MB (or the request over 12 MB)
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
} as const

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES]
