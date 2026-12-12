import type { District } from '../../../constants/districts'

// Proposed, needs backend owner
export type WeddingStyle = 'PORUWA' | 'BEACH' | 'GARDEN' | 'BALLROOM' | 'DESTINATION'

// Proposed, needs backend owner
type GalleryPostBase = {
  id: number
  brideName: string
  groomName: string
  // yyyy-mm-dd
  weddingDate: string
  district: District
  style: WeddingStyle
}

// Proposed, needs backend owner
export type GalleryPostSummary = GalleryPostBase & {
  coverUrl: string
}

// Proposed, needs backend owner
export type GalleryVendor = {
  id: number
  businessName: string
  categoryName: string
}

// Proposed, needs backend owner
export type GalleryPostDetail = GalleryPostBase & {
  story: string
  // First one is the cover
  photoUrls: string[]
  vendors: GalleryVendor[]
}
