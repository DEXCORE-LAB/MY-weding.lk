import type { PackageAttribute } from './vendor'

// Shapes match the backend packages API (SMW-109)

export type PackageStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED'

export type PackageVisibility = 'PUBLIC' | 'PRIVATE'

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

// Body of POST /vendor/packages. Public only: no coupleUserId field (SN's rule)
export type PackageCreateRequest = {
  name: string
  description: string | null
  price: number
  advancePercent: number
  visibility: 'PUBLIC'
  // key -> value as text, e.g. { coverage_hours: '8', album_included: 'false' }
  attributes: Record<string, string>
}
