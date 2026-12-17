// ErrorResponse.code values from the backend packages API (SMW-109)
export const PACKAGE_ERROR_CODES = {
  // create, 400: no public package left on the plan (drafts and unpublished ones count)
  PACKAGE_LIMIT_REACHED: 'PACKAGE_LIMIT_REACHED',
  // edit, 400: already edited 2 times this month (Sri Lanka time)
  PACKAGE_EDIT_LIMIT_REACHED: 'PACKAGE_EDIT_LIMIT_REACHED',
  // edit / delete, 400: it has a confirmed booking
  PACKAGE_LOCKED: 'PACKAGE_LOCKED',
  // any /vendor/packages call, 403: vendor not approved (e.g. suspended) or has no profile
  VENDOR_NOT_APPROVED: 'VENDOR_NOT_APPROVED',
} as const

export type PackageErrorCode = (typeof PACKAGE_ERROR_CODES)[keyof typeof PACKAGE_ERROR_CODES]
