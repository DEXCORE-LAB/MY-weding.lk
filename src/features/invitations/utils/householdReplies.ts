import type { HouseholdRsvp } from '../types/householdRsvp'

export const RSVP_FILTERS = ['all', 'replied', 'not-replied'] as const

export type RsvpFilter = (typeof RSVP_FILTERS)[number]

// Anything unknown means "all"
export function parseRsvpFilter(value: string | null): RsvpFilter {
  return RSVP_FILTERS.find((filter) => filter === value) ?? 'all'
}

export function answeredCount({ guests }: HouseholdRsvp) {
  return guests.filter((guest) => guest.rsvpStatus !== 'PENDING').length
}

// Replied = every guest has an answer, whoever entered it (so not lastRespondedAt).
// A household without guests is neither replied nor not replied
export type ReplyState = 'no-guests' | 'replied' | 'not-replied'

export function replyState(household: HouseholdRsvp): ReplyState {
  // Checked first: "every guest has answered" is also true for an empty list
  if (household.guests.length === 0) return 'no-guests'
  return answeredCount(household) === household.guests.length ? 'replied' : 'not-replied'
}

export function filterHouseholds(households: HouseholdRsvp[], filter: RsvpFilter) {
  if (filter === 'all') return households
  return households.filter((household) => replyState(household) === filter)
}

// "3 of 8 households replied": total has only the households with guests
export function countReplies(households: HouseholdRsvp[]) {
  const states = households.map(replyState)
  return {
    replied: states.filter((state) => state === 'replied').length,
    total: states.filter((state) => state !== 'no-guests').length,
  }
}
