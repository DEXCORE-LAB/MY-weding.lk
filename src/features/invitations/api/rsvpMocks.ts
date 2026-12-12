import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import type { ErrorResponse, FieldError } from '../../../types/api'
import type { RsvpInvitationResponse, RsvpSubmitRequest } from '../types/rsvp'

// SAMPLE DATA ONLY until the real API exists (SMW-113). Demo tokens:
//   demo-open      3 guests, not answered
//   demo-single    household of one, no deadline, no reception
//   demo-answered  already answered, can still change
//   demo-closed    rsvpOpen false (read-only), no ceremony or reception; PUT gives 409 RSVP_CLOSED
//   demo-error     500 on every call (test the retry)
//   demo-closing   open on GET, but PUT gives 409 RSVP_CLOSED (closed while the page was open)
//   demo-bad-request  PUT gives 400: on `message` as a field error if one was typed,
//                     otherwise a general error
//   anything else  404

const MOCK_DELAY_MS = 600
const MESSAGE_MAX = 500

const baseInvitation = {
  brideName: 'Nimali',
  groomName: 'Kasun',
  weddingDate: '2027-03-20',
  venue: 'Sample Hotel, Colombo',
  coupleImageUrl: null,
  ceremonyTime: '08:30',
  ceremonyNote: 'Please arrive by 8:00 AM',
  receptionTime: '18:30',
  receptionNote: 'Dinner and dancing',
  rsvpDeadline: '2027-02-20',
  rsvpOpen: true,
  rsvpMessage: null,
  lastRespondedAt: null,
} satisfies Partial<RsvpInvitationResponse>

const sampleInvitations: Record<string, RsvpInvitationResponse> = {
  'demo-open': {
    ...baseInvitation,
    householdName: 'The Perera family',
    guests: [
      { id: 1, fullName: 'Sample Guest One', rsvpStatus: 'PENDING' },
      { id: 2, fullName: 'Sample Guest Two', rsvpStatus: 'PENDING' },
      { id: 3, fullName: 'Sample Guest Three', rsvpStatus: 'PENDING' },
    ],
  },
  'demo-single': {
    ...baseInvitation,
    householdName: 'Sample Guest Four',
    rsvpDeadline: null,
    receptionTime: null,
    receptionNote: null,
    guests: [{ id: 4, fullName: 'Sample Guest Four', rsvpStatus: 'PENDING' }],
  },
  'demo-answered': {
    ...baseInvitation,
    householdName: 'The Silva family',
    guests: [
      { id: 5, fullName: 'Sample Guest Five', rsvpStatus: 'ACCEPTED' },
      { id: 6, fullName: 'Sample Guest Six', rsvpStatus: 'MAYBE' },
    ],
    rsvpMessage: 'Looking forward to it!',
    lastRespondedAt: '2026-12-05T10:30:00Z',
  },
  'demo-closed': {
    ...baseInvitation,
    householdName: 'The Fernando family',
    rsvpDeadline: '2026-12-01',
    rsvpOpen: false,
    ceremonyTime: null,
    ceremonyNote: null,
    receptionTime: null,
    receptionNote: null,
    guests: [
      { id: 7, fullName: 'Sample Guest Seven', rsvpStatus: 'ACCEPTED' },
      { id: 8, fullName: 'Sample Guest Eight', rsvpStatus: 'DECLINED' },
    ],
    rsvpMessage: null,
    lastRespondedAt: '2026-11-28T08:15:00Z',
  },
  'demo-closing': {
    ...baseInvitation,
    householdName: 'The Jayasinghe family',
    guests: [
      { id: 9, fullName: 'Sample Guest Nine', rsvpStatus: 'PENDING' },
      { id: 10, fullName: 'Sample Guest Ten', rsvpStatus: 'PENDING' },
    ],
  },
  'demo-bad-request': {
    ...baseInvitation,
    householdName: 'The Wickramasinghe family',
    guests: [
      { id: 11, fullName: 'Sample Guest Eleven', rsvpStatus: 'PENDING' },
      { id: 12, fullName: 'Sample Guest Twelve', rsvpStatus: 'PENDING' },
    ],
  },
}

// Submitted answers per token, so going back to the page shows them (lost on refresh)
const savedInvitations = new Map<string, RsvpInvitationResponse>()

function wait(signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const cancel = () => reject(new AxiosError('canceled', AxiosError.ERR_CANCELED))
    if (signal?.aborted) return cancel()
    const timer = setTimeout(resolve, MOCK_DELAY_MS)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        cancel()
      },
      { once: true },
    )
  })
}

// Builds the same error shape axios gives for a real backend error
function mockError(
  status: number,
  error: string,
  message: string,
  token: string,
  extra: { code?: string; fieldErrors?: FieldError[] } = {},
) {
  const data: ErrorResponse = {
    timestamp: new Date().toISOString(),
    status,
    error,
    message,
    path: `/api/v1/rsvp/${token}`,
    ...extra,
  }
  const response: AxiosResponse<ErrorResponse> = {
    data,
    status,
    statusText: error,
    headers: {},
    config: { headers: new AxiosHeaders() },
  }
  const axiosCode = status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST
  return new AxiosError(message, axiosCode, undefined, undefined, response)
}

function findInvitation(token: string) {
  if (token === 'demo-error') {
    throw mockError(500, 'Internal Server Error', 'Something went wrong. Please try again.', token)
  }
  const invitation = savedInvitations.get(token) ?? sampleInvitations[token]
  if (!invitation) {
    throw mockError(404, 'Not Found', 'This invitation link is not valid.', token)
  }
  return invitation
}

export async function mockGetRsvp(token: string, signal?: AbortSignal) {
  await wait(signal)
  return structuredClone(findInvitation(token))
}

export async function mockSubmitRsvp(token: string, body: RsvpSubmitRequest) {
  await wait()
  const invitation = findInvitation(token)

  if (token === 'demo-closing') {
    // Closes now, so the reload after the 409 comes back read-only
    savedInvitations.set(token, { ...invitation, rsvpOpen: false })
  }
  if (!invitation.rsvpOpen || token === 'demo-closing') {
    throw mockError(409, 'Conflict', 'RSVPs for this wedding are closed.', token, {
      code: 'RSVP_CLOSED',
    })
  }

  const message = body.message?.trim() ?? ''
  if (token === 'demo-bad-request') {
    throw message
      ? mockError(400, 'Bad Request', 'Validation failed.', token, {
          fieldErrors: [{ field: 'message', message: 'was rejected by the server (sample error)' }],
        })
      : mockError(400, 'Bad Request', 'Please answer for every guest.', token)
  }
  if (message.length > MESSAGE_MAX) {
    throw mockError(400, 'Bad Request', 'Validation failed.', token, {
      fieldErrors: [{ field: 'message', message: `must be at most ${MESSAGE_MAX} characters` }],
    })
  }

  // Exactly one valid answer for every guest on the invitation
  const answers = new Map(body.answers.map((a) => [a.guestId, a.rsvpStatus]))
  const allAnswered =
    answers.size === body.answers.length &&
    answers.size === invitation.guests.length &&
    invitation.guests.every((g) => answers.has(g.id)) &&
    [...answers.values()].every((s) => s === 'ACCEPTED' || s === 'DECLINED' || s === 'MAYBE')
  if (!allAnswered) {
    throw mockError(400, 'Bad Request', 'Please answer for every guest.', token)
  }

  const updated: RsvpInvitationResponse = {
    ...invitation,
    guests: invitation.guests.map((g) => ({ ...g, rsvpStatus: answers.get(g.id) ?? g.rsvpStatus })),
    rsvpMessage: message || null,
    lastRespondedAt: new Date().toISOString(),
  }
  savedInvitations.set(token, updated)
  return structuredClone(updated)
}
