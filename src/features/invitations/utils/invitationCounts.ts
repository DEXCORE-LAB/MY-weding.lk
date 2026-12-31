import type { Household } from '../../guests/types/guest'
import type { HouseholdRsvp } from '../types/householdRsvp'

export function countGuests(households: Pick<Household, 'guestCount'>[]) {
  return households.reduce((sum, { guestCount }) => sum + guestCount, 0)
}

export function countLinks(rsvps: Pick<HouseholdRsvp, 'hasLink'>[]) {
  return rsvps.filter(({ hasLink }) => hasLink).length
}
