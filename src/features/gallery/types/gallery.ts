import type { District } from '../../../constants/districts'

export type WeddingStyle = 'PORUWA' | 'BEACH' | 'GARDEN' | 'BALLROOM' | 'DESTINATION'

type GalleryPostBase = {
  id: number
  brideName: string
  groomName: string
  // yyyy-mm-dd
  weddingDate: string
  district: District
  style: WeddingStyle
}

// GET /gallery/posts (SMW-137)
export type GalleryPostSummary = GalleryPostBase & {
  coverUrl: string
}

// Proposed: tagging vendors comes in Sprint 4
export type GalleryVendor = {
  id: number
  businessName: string
  categoryName: string
}

// GET /gallery/posts/{id} (SMW-137)
export type GalleryPostDetail = GalleryPostBase & {
  story: string
  // First one is the cover
  photoUrls: string[]
  // Not sent yet, see GalleryVendor
  vendors?: GalleryVendor[]
}
