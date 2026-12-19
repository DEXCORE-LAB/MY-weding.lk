import type { GuestSide, RsvpStatus } from '../types/guest'
import { GUEST_SIDES, RSVP_STATUS_LABELS } from './guestOptions'

// Reply chips, in order. The URL holds these slugs (?status=no-reply); "all" is left out
export const GUEST_FILTERS = ['all', 'attending', 'not-attending', 'maybe', 'no-reply'] as const

export type GuestFilter = (typeof GUEST_FILTERS)[number]

const FILTER_STATUS: Record<GuestFilter, RsvpStatus | null> = {
  all: null,
  attending: 'ACCEPTED',
  'not-attending': 'DECLINED',
  maybe: 'MAYBE',
  'no-reply': 'PENDING',
}

export const GUEST_FILTER_LABELS: Record<GuestFilter, string> = {
  all: 'All',
  attending: RSVP_STATUS_LABELS.ACCEPTED,
  'not-attending': RSVP_STATUS_LABELS.DECLINED,
  maybe: RSVP_STATUS_LABELS.MAYBE,
  'no-reply': RSVP_STATUS_LABELS.PENDING,
}

export function filterToStatus(filter: GuestFilter) {
  return FILTER_STATUS[filter]
}

// Anything unknown means "all"
export function parseGuestFilter(value: string | null): GuestFilter {
  return GUEST_FILTERS.find((filter) => filter === value) ?? 'all'
}

// The URL holds the side in lower case (?side=bride)
export function parseSide(value: string | null): GuestSide | null {
  return GUEST_SIDES.find((side) => side.toLowerCase() === value) ?? null
}
