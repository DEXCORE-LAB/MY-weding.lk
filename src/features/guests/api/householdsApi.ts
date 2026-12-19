import { api } from '../../../lib/axios'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import type { Household, HouseholdRequest, RsvpDeadlineRequest, RsvpLink } from '../types/guest'

// Households

// Every household, sorted by name, with its guest count
export async function getHouseholds(signal?: AbortSignal) {
  const { data } = await api.get<Household[]>('/couple/households', { signal })
  return data
}

export async function createHousehold(body: HouseholdRequest) {
  const { data } = await api.post<Household>('/couple/households', body)
  return data
}

// Replaces every field: null contact details or notes are cleared
export async function updateHousehold(id: number, body: HouseholdRequest) {
  const { data } = await api.put<Household>(`/couple/households/${id}`, body)
  return data
}

// Also deletes its guests and its RSVP link
export async function deleteHousehold(id: number) {
  await api.delete(`/couple/households/${id}`)
}

// RSVP link (check when backend step 4 is done)

// null = no link yet (the backend sends 404)
export async function getRsvpLink(householdId: number, signal?: AbortSignal) {
  try {
    const { data } = await api.get<RsvpLink>(`/couple/households/${householdId}/rsvp-link`, {
      signal,
    })
    return data
  } catch (error) {
    if (getErrorStatus(error) === 404) return null
    throw error
  }
}

// A new link replaces the old one, which stops working at once
export async function createRsvpLink(householdId: number) {
  const { data } = await api.post<RsvpLink>(`/couple/households/${householdId}/rsvp-link`)
  return data
}

// 404 when there's no link yet, 400 RSVP_DEADLINE_IN_PAST for a past date
export async function setRsvpDeadline(householdId: number, body: RsvpDeadlineRequest) {
  const { data } = await api.put<RsvpLink>(
    `/couple/households/${householdId}/rsvp-deadline`,
    body,
  )
  return data
}
