import type { GuestSide, RsvpStatus } from '../types/guest'

// Same values and order as the backend enums
export const GUEST_SIDES = ['BRIDE', 'GROOM', 'BOTH'] as const satisfies readonly GuestSide[]

export const RSVP_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'DECLINED',
  'MAYBE',
] as const satisfies readonly RsvpStatus[]

export const SIDE_LABELS: Record<GuestSide, string> = {
  BRIDE: "Bride's side",
  GROOM: "Groom's side",
  BOTH: 'Both sides',
}

export const RSVP_STATUS_LABELS: Record<RsvpStatus, string> = {
  ACCEPTED: 'Attending',
  DECLINED: 'Not attending',
  MAYBE: 'Maybe',
  PENDING: 'No reply',
}
