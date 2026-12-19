// ErrorResponse.code values from the backend guest list API (GuestErrorCodes, SMW-113)
export const GUEST_ERROR_CODES = {
  // add / edit guest, 400: tableLabel sent while rsvpStatus isn't ACCEPTED
  GUEST_TABLE_NEEDS_ACCEPTED: 'GUEST_TABLE_NEEDS_ACCEPTED',
  // set deadline, 400: date before today. Check when backend step 4 is done
  RSVP_DEADLINE_IN_PAST: 'RSVP_DEADLINE_IN_PAST',
} as const

export type GuestErrorCode = (typeof GUEST_ERROR_CODES)[keyof typeof GUEST_ERROR_CODES]
