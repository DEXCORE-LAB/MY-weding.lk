import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  GallerySubmission,
  GallerySubmissionSummary,
  RejectPostRequest,
  SubmissionListParams,
} from '../types/adminGallery'

const BASE = '/admin/gallery/submissions'

// Newest first (SMW-137)
export async function getSubmissions(params: SubmissionListParams, signal?: AbortSignal) {
  const { data } = await api.get<PageResponse<GallerySubmissionSummary>>(BASE, { params, signal })
  return data
}

// 404 when the couple edited or deleted the post meanwhile
export async function getSubmission(id: number, signal?: AbortSignal) {
  const { data } = await api.get<GallerySubmission>(`${BASE}/${id}`, { signal })
  return data
}

// Both: 404 as above, 409 GALLERY_ALREADY_REVIEWED when another admin was first
export async function approveSubmission(id: number) {
  const { data } = await api.post<GallerySubmission>(`${BASE}/${id}/approve`)
  return data
}

export async function rejectSubmission(id: number, body: RejectPostRequest) {
  const { data } = await api.post<GallerySubmission>(`${BASE}/${id}/reject`, body)
  return data
}
