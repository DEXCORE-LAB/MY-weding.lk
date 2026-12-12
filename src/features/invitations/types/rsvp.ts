// Contract for the guest RSVP API (GET + PUT /rsvp/{token}); M4 builds it with SMW-113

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
  // Names will come from the couple profile (SMW-94)
  brideName: string
  groomName: string
  // yyyy-mm-dd (date only, no time zone)
  weddingDate: string
  // Plain text, e.g. "Cinnamon Grand, Colombo"
  venue: string
  // Mock fields until the wedding-details API exists (times are HH:mm, 24-hour)
  coupleImageUrl: string | null
  ceremonyTime: string | null
  ceremonyNote: string | null
  receptionTime: string | null
  receptionNote: string | null
  // yyyy-mm-dd, null when the couple set no deadline
  rsvpDeadline: string | null
  // False = read-only, answers can't be changed
  rsvpOpen: boolean
  // Everyone on this invitation, in display order
  guests: RsvpGuest[]
  // Note from the household, null if none
  rsvpMessage: string | null
  // ISO date-time of the last submit, null if never answered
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
