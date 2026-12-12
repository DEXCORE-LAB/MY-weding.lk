// Router state a GalleryCard passes to the post, so "Back to gallery" keeps ?page=
export type GalleryLinkState = {
  gallerySearch: string
}

export function galleryLinkState(search: string): GalleryLinkState {
  return { gallerySearch: search }
}

// History state can be anything (old entries, other pages), so check it first
export function getGallerySearch(state: unknown) {
  if (typeof state !== 'object' || state === null || !('gallerySearch' in state)) return ''
  const search = state.gallerySearch
  return typeof search === 'string' && search.startsWith('?') ? search : ''
}
