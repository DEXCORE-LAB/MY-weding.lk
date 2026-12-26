import type { PackageAttribute } from './vendor'

// Shapes match the backend packages API (SMW-109)

export type PackageStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED'

export type PackageVisibility = 'PUBLIC' | 'PRIVATE'

// Either name can be null (older accounts without names)
export type CoupleNames = {
  brideName: string | null
  groomName: string | null
}

// The vendor's own package, from /vendor/packages
export type OwnPackage = {
  id: number
  name: string
  description: string | null
  // Total price in LKR
  price: number
  // 10–20
  advancePercent: number
  visibility: PackageVisibility
  // Only set on a private package
  coupleUserId: number | null
  // Private only (SMW-134): null on public packages and when the couple's account is gone
  coupleNames: CoupleNames | null
  status: PackageStatus
  // Has a confirmed booking: no edit or delete, publish and unpublish still work
  locked: boolean
  displayOrder: number
  // Null when edits don't count (drafts and private packages)
  editsLeftThisMonth: number | null
  attributes: PackageAttribute[]
  createdAt: string
  updatedAt: string
}

// A package as couples and guests see it, from compare and /couple/packages
export type PackageListing = {
  id: number
  vendorId: number
  vendorBusinessName: string
  // Same code as in GET /categories, e.g. PHOTOGRAPHER
  categoryCode: string
  name: string
  description: string | null
  price: number
  advancePercent: number
  // True = made for the logged-in couple only
  privatePackage: boolean
  attributes: PackageAttribute[]
}

// What the vendor fills in, for create and edit
export type PackageFields = {
  name: string
  description: string | null
  price: number
  advancePercent: number
  // key -> value as text, e.g. { coverage_hours: '8', album_included: 'false' }
  attributes: Record<string, string>
}

// Body of POST /vendor/packages. A private one is for a couple who sent this vendor a
// booking request (SMW-134); both stay as created
export type PackageCreateRequest = PackageFields &
  ({ visibility: 'PUBLIC' } | { visibility: 'PRIVATE'; coupleUserId: number })

// Body of PUT /vendor/packages/{id}. Visibility and couple stay as created, so never sent
export type PackageUpdateRequest = PackageFields

// A couple who sent this vendor a booking request, from /vendor/booking-couples (SMW-134).
// Each couple once, newest request first, with that request's wedding date (yyyy-mm-dd)
export type BookingCouple = {
  coupleUserId: number
  // Null when the account is gone
  coupleNames: CoupleNames | null
  weddingDate: string
}
