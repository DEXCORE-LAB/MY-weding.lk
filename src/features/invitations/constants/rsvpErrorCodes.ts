// ErrorResponse.code values of PUT /rsvp/{token} (all 400)

// The deadline has passed
export const RSVP_CLOSED = 'RSVP_CLOSED'

// The couple changed the household's guests while the page was open
const GUESTS_CHANGED_CODES = ['RSVP_UNKNOWN_GUEST', 'RSVP_ANSWERS_INCOMPLETE']

export function isGuestsChanged(code: string | undefined) {
  return code !== undefined && GUESTS_CHANGED_CODES.includes(code)
}
