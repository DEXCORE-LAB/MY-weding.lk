import type { RsvpStatus } from '../../guests/types/guest'
import type { HouseholdRsvp, HouseholdRsvpGuest } from '../types/householdRsvp'

export const RSVP_FILTERS = ['all', 'replied', 'not-replied'] as const

export type RsvpFilter = (typeof RSVP_FILTERS)[number]

// Anything unknown means "all"
export function parseRsvpFilter(value: string | null): RsvpFilter {
  return RSVP_FILTERS.find((filter) => filter === value) ?? 'all'
}

function hasAnswered(guest: HouseholdRsvpGuest) {
  return guest.rsvpStatus !== 'PENDING'
}

export function answeredCount({ guests }: HouseholdRsvp) {
  return guests.filter(hasAnswered).length
}

// Replied = every guest has an answer, whoever entered it (so not lastRespondedAt).
// Partly replied = some guests have an answer. A household without guests is none of the three
export type ReplyState = 'no-guests' | 'replied' | 'partly-replied' | 'not-replied'

export function replyState(household: HouseholdRsvp): ReplyState {
  // Checked first: "every guest has answered" is also true for an empty list
  if (household.guests.length === 0) return 'no-guests'
  const answered = answeredCount(household)
  if (answered === 0) return 'not-replied'
  return answered === household.guests.length ? 'replied' : 'partly-replied'
}

export function filterHouseholds(households: HouseholdRsvp[], filter: RsvpFilter) {
  if (filter === 'all') return households
  return households.filter((household) => {
    const state = replyState(household)
    // Partly replied households are still waiting for someone
    return state === filter || (filter === 'not-replied' && state === 'partly-replied')
  })
}

// Under "Not replied", guests who already answered are left out
export function guestsToShow({ guests }: HouseholdRsvp, filter: RsvpFilter) {
  return filter === 'not-replied' ? guests.filter((guest) => !hasAnswered(guest)) : guests
}

// "3 of 8 households replied": total has only the households with guests
export function countReplies(households: HouseholdRsvp[]) {
  const states = households.map(replyState)
  return {
    replied: states.filter((state) => state === 'replied').length,
    total: states.filter((state) => state !== 'no-guests').length,
  }
}

// Every guest of every household, per answer
export function countAnswers(households: HouseholdRsvp[]) {
  const counts: Record<RsvpStatus, number> = { ACCEPTED: 0, DECLINED: 0, MAYBE: 0, PENDING: 0 }
  let total = 0
  for (const { guests } of households) {
    for (const { rsvpStatus } of guests) {
      counts[rsvpStatus] += 1
      total += 1
    }
  }
  return { counts, total }
}
