import type { RsvpAnswer, RsvpStatus } from '../types/rsvp'

// One wording for the badge and the form
export const RSVP_STATUS_LABELS: Record<RsvpStatus, string> = {
  ACCEPTED: 'Attending',
  DECLINED: 'Not attending',
  MAYBE: 'Maybe',
  PENDING: 'No answer',
}

// Form order
export const RSVP_ANSWERS = ['ACCEPTED', 'DECLINED', 'MAYBE'] as const satisfies RsvpAnswer[]
