import type { District } from '../../../constants/districts'

// Short category, as it comes inside a VendorSummary
export type VendorCategory = {
  id: number
  code: string
  name: string
}

// Same values as the backend AttributeDataType enum
export type AttributeDataType = 'INTEGER' | 'DECIMAL' | 'TEXT' | 'BOOLEAN'

// A package detail a category asks for, e.g. "Maximum guests"
export type CategoryAttribute = {
  key: string
  label: string
  dataType: AttributeDataType
  unit: string | null
  required: boolean
}

// Full category from GET /categories
export type Category = VendorCategory & {
  description: string
  attributes: CategoryAttribute[]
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

// What GET /vendors understands (no date until bookings exist)
export type VendorListFilters = Omit<VendorFilters, 'date'>
