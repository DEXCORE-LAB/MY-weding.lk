// ErrorResponse.code values from the backend admin forum API (SMW-140)
export const FORUM_ERROR_CODES = {
  // hide, 409: another admin was first, and their reason is kept
  FORUM_POST_ALREADY_HIDDEN: 'FORUM_POST_ALREADY_HIDDEN',
} as const
