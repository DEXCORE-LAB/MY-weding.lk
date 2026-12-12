import type { RsvpInvitationResponse, RsvpSubmitRequest } from '../types/rsvp'
import { mockGetRsvp, mockSubmitRsvp } from './rsvpMocks'

// TODO(M4): swap the mocks for the real calls when the RSVP API is built (SMW-113):
//   api.get<RsvpInvitationResponse>(`/rsvp/${encodeURIComponent(token)}`, { signal })
//   api.put<RsvpInvitationResponse>(`/rsvp/${encodeURIComponent(token)}`, body)

// Public, no login; 404 when the token is unknown
export async function getRsvp(
  token: string,
  signal?: AbortSignal,
): Promise<RsvpInvitationResponse> {
  return mockGetRsvp(token, signal)
}

// Public, no login; returns the updated invitation.
// 400 unless every guest is answered once (message max 500), 409 RSVP_CLOSED when closed
export async function submitRsvp(
  token: string,
  body: RsvpSubmitRequest,
): Promise<RsvpInvitationResponse> {
  return mockSubmitRsvp(token, body)
}
