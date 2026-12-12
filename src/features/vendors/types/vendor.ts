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
  // Null when the vendor has no description
  shortDescription: string | null
  // Lowest public published package price, null if none
  startingPrice: number | null
  // Always null in Sprint 1
  coverImageUrl: string | null
  // True only with an approved business document; missing means false (SMW-98)
  verifiedDocument?: boolean
  // From forum reviews later
  averageRating: number | null
  reviewCount: number
}

// One filled-in package detail; value is always text, read it by dataType
export type PackageAttribute = {
  key: string
  label: string
  dataType: AttributeDataType
  unit: string | null
  value: string
}

export type VendorPackage = {
  id: number
  name: string
  description: string | null
  // Total price in LKR
  price: number
  // 10–20, set by the vendor
  advancePercent: number
  attributes: PackageAttribute[]
}

// GET /vendors/{id}; only approved vendors and public, published packages
export type VendorDetail = {
  id: number
  businessName: string
  category: VendorCategory
  district: District
  description: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  phone: string | null
  email: string | null
  websiteUrl: string | null
  facebookUrl: string | null
  instagramUrl: string | null
  startingPrice: number | null
  // True only with an approved business document; missing means false (SMW-98)
  verifiedDocument?: boolean
  // From forum reviews later
  averageRating: number | null
  reviewCount: number
  packages: VendorPackage[]
}

// Sample data until Sprint 2: best-guess shape, check it when the portfolio API exists
export type PortfolioItem = {
  id: number
  title: string
  // Null in the sample data (placeholder tile)
  imageUrl: string | null
}

// Sample data until Sprint 2: reviews will come from the forum (Member 5); best-guess
// shape, field names follow forum posts (authorName, createdAt) plus rating
export type VendorReview = {
  id: number
  authorName: string
  // 1–5
  rating: number
  title: string
  body: string
  // ISO date-time
  createdAt: string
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
