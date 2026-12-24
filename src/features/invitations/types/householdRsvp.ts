import type { RsvpStatus, RsvpUpdatedBy } from '../../guests/types/guest'

export type HouseholdRsvpGuest = {
  id: number
  fullName: string
  rsvpStatus: RsvpStatus
  // Null until someone answers
  rsvpUpdatedBy: RsvpUpdatedBy | null
}

// One household of GET /couple/rsvps (SMW-127), sorted by name. Never has the link itself
export type HouseholdRsvp = {
  householdId: number
  householdName: string
  hasLink: boolean
  // yyyy-mm-dd, null when there's no deadline
  deadline: string | null
  // Latest reply through the link. Null when only the couple entered the answers
  lastRespondedAt: string | null
  message: string | null
  // By name; empty for a household without guests
  guests: HouseholdRsvpGuest[]
}
