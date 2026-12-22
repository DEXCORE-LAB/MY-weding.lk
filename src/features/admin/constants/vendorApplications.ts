import type { ApplicationFilter, RejectionReason } from '../types/vendorApplication'

// Backend enum codes, in its order (also the order in the rejection email)
export const REJECTION_REASON_CODES = [
  'DOCUMENT_UNCLEAR',
  'DOCUMENT_INVALID',
  'SOCIAL_LINK_NOT_BUSINESS',
  'DETAILS_MISMATCH',
  'OTHER',
] as const

// Labels for the admin (the vendor's email has the backend's own text)
export const REJECTION_REASONS: { value: RejectionReason; label: string }[] = [
  { value: 'DOCUMENT_UNCLEAR', label: 'PDF is unclear' },
  { value: 'DOCUMENT_INVALID', label: 'Not a valid business document' },
  { value: 'SOCIAL_LINK_NOT_BUSINESS', label: "Social link doesn't show the business" },
  { value: 'DETAILS_MISMATCH', label: "Details don't match the proof" },
  { value: 'OTHER', label: 'Other (explain in the note)' },
]

export function rejectionReasonLabel(reason: RejectionReason) {
  return REJECTION_REASONS.find((r) => r.value === reason)?.label ?? reason
}

// Tab order; Pending is the default
export const APPLICATION_FILTERS: { value: ApplicationFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

export const DEFAULT_APPLICATION_FILTER: ApplicationFilter = 'PENDING'

export function isApplicationFilter(value: string | null): value is ApplicationFilter {
  return APPLICATION_FILTERS.some((s) => s.value === value)
}

// Backend allows 1–50
export const APPLICATIONS_PAGE_SIZE = 20

// Backend @Size(max = 500), counted like JS length
export const MAX_REJECTION_NOTE_LENGTH = 500
