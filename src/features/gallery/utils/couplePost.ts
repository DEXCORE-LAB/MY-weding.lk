import type { CoupleGalleryPost, GalleryPhoto } from '../types/coupleGallery'

export type CouplePostState = 'none' | 'public' | 'waiting' | 'rejected'

// The newest version decides; post.published says if an older one is still public
export function getCouplePostState(post: CoupleGalleryPost): CouplePostState {
  if (post.submission) return post.submission.status === 'REJECTED' ? 'rejected' : 'waiting'
  return post.published ? 'public' : 'none'
}

// Every photo we store for the couple, once each. This is what the limit counts
export function getStoredPhotos(post: CoupleGalleryPost): GalleryPhoto[] {
  const photos = [
    ...(post.submission?.photos ?? []),
    ...(post.published?.photos ?? []),
    ...post.unusedPhotos,
  ]
  return [...new Map(photos.map((photo) => [photo.id, photo])).values()]
}
