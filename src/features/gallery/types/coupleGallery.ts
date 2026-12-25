import type { District } from '../../../constants/districts'
import type { WeddingStyle } from './gallery'

export type GalleryPhoto = {
  id: number
  url: string
}

export type GalleryVersionStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

// Names, date and district are copied from the account when the couple submits
export type CouplePostVersion = {
  id: number
  status: GalleryVersionStatus
  brideName: string
  groomName: string
  // yyyy-mm-dd
  weddingDate: string
  district: District
  style: WeddingStyle
  story: string
  // In order, the first one is the cover
  photos: GalleryPhoto[]
  submittedAt: string
  // Only when REJECTED
  rejectReason: string | null
}

// Why the couple can't share or edit now, in the order the backend checks them
export type GalleryBlockedReason =
  | 'GALLERY_BOOKING_REQUIRED'
  | 'GALLERY_WEDDING_DETAILS_REQUIRED'
  | 'GALLERY_NAMES_REQUIRED'

// GET and PUT /couple/gallery/post (SMW-137)
export type CoupleGalleryPost = {
  // For the public link; null until a version is approved
  postId: number | null
  canPost: boolean
  // null when canPost is true
  blockedReason: GalleryBlockedReason | null
  // What everyone sees now
  published: CouplePostVersion | null
  // Waiting for an admin, or rejected
  submission: CouplePostVersion | null
  // Uploaded but in neither version; they count towards the storage limit
  unusedPhotos: GalleryPhoto[]
}

// Body of PUT /couple/gallery/post
export type SharePostRequest = {
  style: WeddingStyle
  story: string
  photoIds: number[]
}
