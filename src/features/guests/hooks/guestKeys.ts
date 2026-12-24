import type { GuestListParams } from '../types/guest'

const all = ['couple-guests'] as const

// All guest list query keys in one place, so a mutation can refresh a whole group
export const guestKeys = {
  all,
  households: () => [...all, 'households'] as const,
  householdList: () => [...guestKeys.households(), 'list'] as const,
  rsvpLink: (householdId: number) => [...guestKeys.households(), 'rsvp-link', householdId] as const,
  guests: () => [...all, 'guests'] as const,
  guestLists: () => [...guestKeys.guests(), 'list'] as const,
  guestList: (params: GuestListParams) => [...guestKeys.guestLists(), params] as const,
  // The RSVPs page (GET /couple/rsvps). Here, so refreshing `all` covers it too
  replies: () => [...all, 'replies'] as const,
  summary: () => [...all, 'summary'] as const,
}
