import type { Household } from '../types/guest'

// Households with a phone or email, so the couple can send them their invitation
export function countReachable(households: Pick<Household, 'contactEmail' | 'contactPhone'>[]) {
  return households.filter(({ contactEmail, contactPhone }) => contactEmail || contactPhone).length
}
