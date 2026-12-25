import type { District } from '../../../constants/districts'
import type { CouplePostVersion, GalleryVersionStatus } from './coupleGallery'
import type { WeddingStyle } from './gallery'

// GET /admin/gallery/submissions (SMW-137). The id is the version's: every edit gets a new one
export type GallerySubmissionSummary = {
  id: number
  status: GalleryVersionStatus
  brideName: string
  groomName: string
  // yyyy-mm-dd
  weddingDate: string
  district: District
  style: WeddingStyle
  coverUrl: string
  submittedAt: string
}

// GET /admin/gallery/submissions/{id}, and the answer to approve and reject
export type GallerySubmission = {
  submission: CouplePostVersion
  // null while it waits
  reviewedAt: string | null
  // What everyone sees now, to compare an edit with. null for a first post
  published: CouplePostVersion | null
}

export type SubmissionListParams = {
  status: GalleryVersionStatus
  // 0-based
  page: number
  size: number
}

// Body of POST /admin/gallery/submissions/{id}/reject
export type RejectPostRequest = {
  reason: string
}
