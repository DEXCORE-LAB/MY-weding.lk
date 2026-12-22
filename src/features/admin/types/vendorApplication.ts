import type { District } from '../../../constants/districts'
import type { REJECTION_REASON_CODES } from '../constants/vendorApplications'

// Shapes match the backend admin vendor-applications API (SMW-105)

export type VendorApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

// ALL = no status filter
export type ApplicationFilter = VendorApplicationStatus | 'ALL'

export type RejectionReason = (typeof REJECTION_REASON_CODES)[number]

export type ApplicationCategory = {
  id: number
  code: string
  name: string
}

// One row of the list. Business details are the vendor's current ones
export type ApplicationSummary = {
  id: number
  businessName: string
  category: ApplicationCategory
  district: District
  email: string | null
  submittedAt: string
  hasProof: boolean
  socialLink: string | null
  status: VendorApplicationStatus
}

// An earlier application of the same vendor
export type PreviousApplication = {
  id: number
  status: VendorApplicationStatus
  submittedAt: string
  hasProof: boolean
  socialLink: string | null
  rejectionReasons: RejectionReason[]
  rejectionNote: string | null
  reviewedAt: string | null
  // Admin user id only, the backend sends no name
  reviewedBy: number | null
}

export type Applicant = {
  id: number
  userId: number
  ownerName: string
  businessName: string
  category: ApplicationCategory
  district: District
  description: string | null
  phone: string | null
  email: string | null
}

export type ApplicationDetail = PreviousApplication & {
  vendor: Applicant
  // Newest first
  previousApplications: PreviousApplication[]
}

export type ApplicationListParams = {
  status: ApplicationFilter
  page: number
  size: number
}

export type RejectApplicationRequest = {
  reasons: RejectionReason[]
  // Left out when empty
  note?: string
}

// Answer of approve and reject
export type ReviewResult = {
  id: number
  status: VendorApplicationStatus
  reviewedAt: string
}
