import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type { GalleryPostDetail, GalleryPostSummary } from '../types/gallery'

// Public, approved posts only, newest approval first; page is 0-based
export async function getGalleryPosts(page: number, size: number, signal?: AbortSignal) {
  const { data } = await api.get<PageResponse<GalleryPostSummary>>('/gallery/posts', {
    params: { page, size },
    signal,
  })
  return data
}

// Public; 404 when the post is unknown or not approved
export async function getGalleryPost(id: number, signal?: AbortSignal) {
  const { data } = await api.get<GalleryPostDetail>(`/gallery/posts/${id}`, { signal })
  return data
}
