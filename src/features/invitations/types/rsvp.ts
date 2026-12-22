// The public RSVP API: GET + PUT /rsvp/{token} (SMW-113, SMW-125)

// Same values as the backend; PENDING = not answered yet
export type RsvpStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'MAYBE'

// What a guest can pick on the form
export type RsvpAnswer = Exclude<RsvpStatus, 'PENDING'>

export type RsvpGuest = {
  id: number
  fullName: string
  rsvpStatus: RsvpStatus
}

// GET /rsvp/{token}: public, the token in the invitation link is the only key
export type RsvpInvitationResponse = {
  householdName: string
  // Everyone on this invitation, by name
  guests: RsvpGuest[]
  // Note from the household, null if none
  message: string | null
  // yyyy-mm-dd, null when the couple set no deadline
  deadline: string | null
  // False = read-only, answers can't be changed
  open: boolean
  // Null for couples who signed up before names were stored
  brideName: string | null
  groomName: string | null
  // yyyy-mm-dd (date only, no time zone), null until the couple sets it
  weddingDate: string | null
  venueName: string | null
  // ISO date-time of the household's latest reply, null if never answered
  lastRespondedAt: string | null
}

// PUT /rsvp/{token}: one answer for every guest; returns the updated RsvpInvitationResponse
export type RsvpSubmitRequest = {
  answers: {
    guestId: number
    rsvpStatus: RsvpAnswer
  }[]
  // Optional, max 500 characters
  message?: string
}
