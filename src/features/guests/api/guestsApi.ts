import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type { Guest, GuestListParams, GuestRequest, GuestSummary } from '../types/guest'

// Backend allows 1 to 50
export const GUESTS_PAGE_SIZE = 20

// Search matches name, phone or email. A householdId that isn't the couple's gives 404
export async function getGuests(
  { page, search, side, rsvpStatus, householdId }: GuestListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<Guest>>('/couple/guests', {
    params: {
      page,
      size: GUESTS_PAGE_SIZE,
      ...(search !== null && { search }),
      ...(side !== null && { side }),
      ...(rsvpStatus !== null && { rsvpStatus }),
      ...(householdId !== null && { householdId }),
    },
    signal,
  })
  return data
}

// Check when backend step 3 is done (see GuestSummary)
export async function getGuestSummary(signal?: AbortSignal) {
  const { data } = await api.get<GuestSummary>('/couple/guests/summary', { signal })
  return data
}

export async function getGuest(id: number, signal?: AbortSignal) {
  const { data } = await api.get<Guest>(`/couple/guests/${id}`, { signal })
  return data
}

// 404 when the household is gone; 400 GUEST_TABLE_NEEDS_ACCEPTED for a table without ACCEPTED
export async function createGuest(body: GuestRequest) {
  const { data } = await api.post<Guest>('/couple/guests', body)
  return data
}

// Replaces every field. 404 can be the guest or the household
export async function updateGuest(id: number, body: GuestRequest) {
  const { data } = await api.put<Guest>(`/couple/guests/${id}`, body)
  return data
}

export async function deleteGuest(id: number) {
  await api.delete(`/couple/guests/${id}`)
}
