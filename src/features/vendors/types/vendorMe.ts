import type { District } from '../../../constants/districts'
import type { VendorCategory } from './vendor'

// The logged-in vendor's own business, from GET /vendor/me (SMW-110, full profile SMW-121).
// The category comes back even when an admin has made it inactive
export type VendorMe = {
  id: number
  businessName: string
  district: District
  category: VendorCategory
  description: string | null
  phone: string | null
  email: string | null
  address: string | null
  websiteUrl: string | null
  facebookUrl: string | null
  instagramUrl: string | null
  verifiedDocument: boolean
}

// PUT /vendor/me replaces all 7 fields, so always send every one (null clears it).
// Name, category, email and the badge can't be changed here
export type VendorProfileUpdateRequest = {
  description: string | null
  phone: string
  district: District
  address: string | null
  websiteUrl: string | null
  facebookUrl: string | null
  instagramUrl: string | null
}
