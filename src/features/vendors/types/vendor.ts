import type { District } from '../../../constants/districts'

export type VendorCategory = {
  id: number
  code: string
  name: string
}

export type VendorSummary = {
  id: number
  businessName: string
  category: VendorCategory
  district: District
  shortDescription: string
  // Lowest public published package price, null if none
  startingPrice: number | null
  // Always null in Sprint 1
  coverImageUrl: string | null
  // From forum reviews later
  averageRating: number | null
  reviewCount: number
}

export type VendorFilters = {
  // Category code, e.g. WEDDING_ASTROLOGER
  category?: string
  district?: District
  minPrice?: number
  maxPrice?: number
  // yyyy-mm-dd
  date?: string
}
