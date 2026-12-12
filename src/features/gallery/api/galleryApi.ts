import type { PageResponse } from '../../../types/page'
import type { GalleryPostDetail, GalleryPostSummary } from '../types/gallery'
import { mockGetGalleryPost, mockGetGalleryPosts } from './galleryMocks'

// TODO(M4): swap the mocks for the real calls when the gallery API is built (proposed paths):
//   api.get<PageResponse<GalleryPostSummary>>('/gallery/posts', { params: { page, size }, signal })
//   api.get<GalleryPostDetail>(`/gallery/posts/${id}`, { signal })

// Public, approved posts only; page is 0-based
export async function getGalleryPosts(
  page: number,
  size: number,
  signal?: AbortSignal,
): Promise<PageResponse<GalleryPostSummary>> {
  return mockGetGalleryPosts(page, size, signal)
}

// Public; 404 when the post is unknown or not approved
export async function getGalleryPost(id: number, signal?: AbortSignal): Promise<GalleryPostDetail> {
  return mockGetGalleryPost(id, signal)
}
