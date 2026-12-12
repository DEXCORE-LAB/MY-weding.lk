import type { VendorDetail, VendorSummary } from '../types/vendor'

type VerifiedFields = Pick<VendorSummary | VendorDetail, 'verifiedDocument'>

// Partial: a missing rating must hide the stars, not crash the page
type RatingFields = Partial<Pick<VendorSummary | VendorDetail, 'averageRating' | 'reviewCount'>>

// Approved with only a social link is not "verified"; a missing field counts as false
export function isVerified({ verifiedDocument }: VerifiedFields) {
  return verifiedDocument === true
}

// The real rating, or null when there is nothing real to show
export function getRealRating({ averageRating, reviewCount }: RatingFields) {
  if (!averageRating || !reviewCount || averageRating <= 0 || reviewCount <= 0) return null
  return { averageRating, reviewCount }
}
