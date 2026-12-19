// Shapes from the backend guest list API (SMW-113). Optional text is null when empty

export type GuestSide = 'BRIDE' | 'GROOM' | 'BOTH'

// PENDING = no reply yet
export type RsvpStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'MAYBE'

// Who made the last RSVP change: the couple here, or the guest through the link
export type RsvpUpdatedBy = 'COUPLE' | 'GUEST'

// GET /couple/households (sorted by name, not paged) and GET/POST/PUT /couple/households/{id}
export type Household = {
  id: number
  name: string
  side: GuestSide
  contactEmail: string | null
  contactPhone: string | null
  notes: string | null
  guestCount: number
}

// POST and PUT body. PUT replaces everything: null clears a field
export type HouseholdRequest = {
  name: string
  side: GuestSide
  contactEmail: string | null
  contactPhone: string | null
  notes: string | null
}

// One row of GET /couple/guests (sorted by household name, then guest name)
export type Guest = {
  id: number
  householdId: number
  householdName: string
  fullName: string
  phone: string | null
  email: string | null
  side: GuestSide
  rsvpStatus: RsvpStatus
  // Both null until someone answers
  rsvpUpdatedBy: RsvpUpdatedBy | null
  // ISO date-time
  rsvpUpdatedAt: string | null
  // Only for ACCEPTED guests
  tableLabel: string | null
}

// POST and PUT body. rsvpStatus is always sent, so a PUT never resets an answer
export type GuestRequest = {
  householdId: number
  fullName: string
  phone: string | null
  email: string | null
  side: GuestSide
  rsvpStatus: RsvpStatus
  tableLabel: string | null
}

// Filters for GET /couple/guests; null = not filtered. page is 0-based
export type GuestListParams = {
  page: number
  search: string | null
  side: GuestSide | null
  rsvpStatus: RsvpStatus | null
  householdId: number | null
}

// GET /couple/guests/summary. peopleComing = accepted for now (no plus-ones yet).
// Check when backend step 3 is done: householdsResponded from the plan isn't in it yet
export type GuestSummary = {
  totalGuests: number
  accepted: number
  declined: number
  maybe: number
  pending: number
  peopleComing: number
  households: number
}

// GET/POST /couple/households/{id}/rsvp-link. deadline is yyyy-mm-dd or null.
// Check when backend step 4 is done: written from the plan, not from the backend
export type RsvpLink = {
  url: string
  deadline: string | null
}

// PUT /couple/households/{id}/rsvp-deadline; null clears it. Check when backend step 4 is done
export type RsvpDeadlineRequest = {
  deadline: string | null
}
