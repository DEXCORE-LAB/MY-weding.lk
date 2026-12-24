import { api } from '../../../lib/axios'
import type { HouseholdRsvp } from '../types/householdRsvp'

// Every household with its guests' answers (couples only, not paged)
export async function getCoupleRsvps(signal?: AbortSignal) {
  const { data } = await api.get<HouseholdRsvp[]>('/couple/rsvps', { signal })
  return data
}
