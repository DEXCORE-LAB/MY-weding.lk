import type { Guest, GuestRequest } from '../types/guest'

// The form has no phone or email for a guest any more: a household has one of each (SMW-158).
// A PUT clears what isn't sent, so the ones saved earlier go back unchanged
export function keepSavedContact(
  values: Omit<GuestRequest, 'phone' | 'email'>,
  // null = a new guest
  guest: Pick<Guest, 'phone' | 'email'> | null,
): GuestRequest {
  return { ...values, phone: guest?.phone ?? null, email: guest?.email ?? null }
}
