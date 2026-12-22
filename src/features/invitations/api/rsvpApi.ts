import { api } from '../../../lib/axios'
import type { RsvpInvitationResponse, RsvpSubmitRequest } from '../types/rsvp'

const rsvpUrl = (token: string) => `/rsvp/${encodeURIComponent(token)}`

// Public, no login; 404 when the token is unknown or was replaced by a new link
export async function getRsvp(
  token: string,
  signal?: AbortSignal,
): Promise<RsvpInvitationResponse> {
  const { data } = await api.get<RsvpInvitationResponse>(rsvpUrl(token), { signal })
  return data
}

// Public, no login; returns the updated invitation. 400 codes: see rsvpErrorCodes
export async function submitRsvp(
  token: string,
  body: RsvpSubmitRequest,
): Promise<RsvpInvitationResponse> {
  const { data } = await api.put<RsvpInvitationResponse>(rsvpUrl(token), body)
  return data
}
