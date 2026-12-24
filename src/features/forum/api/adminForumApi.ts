import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  AdminForumPostDetail,
  AdminForumPostListParams,
  AdminForumPostSummary,
  ForumComment,
  ForumCommentListParams,
  HideForumPostRequest,
} from '../types/forum'

// ADMIN only (SMW-140)
function postUrl(id: string) {
  return `/admin/forum/posts/${encodeURIComponent(id)}`
}

// Newest first, hidden posts too; page is 0-based
export async function getAdminForumPosts(
  { visibility, category, q, page, size }: AdminForumPostListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<AdminForumPostSummary>>('/admin/forum/posts', {
    params: { visibility, category, q, page, size },
    signal,
  })
  return data
}

export async function getAdminForumPost(id: string, signal?: AbortSignal) {
  const { data } = await api.get<AdminForumPostDetail>(postUrl(id), { signal })
  return data
}

// Oldest first; page is 0-based
export async function getAdminForumComments(
  id: string,
  { page, size }: ForumCommentListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<ForumComment>>(`${postUrl(id)}/comments`, {
    params: { page, size },
    signal,
  })
  return data
}

// 409 FORUM_POST_ALREADY_HIDDEN when another admin was first
export async function hideForumPost(id: string, body: HideForumPostRequest) {
  const { data } = await api.post<AdminForumPostDetail>(`${postUrl(id)}/hide`, body)
  return data
}

// Fine if it's already visible
export async function showForumPost(id: string) {
  const { data } = await api.post<AdminForumPostDetail>(`${postUrl(id)}/show`)
  return data
}

// For good, with its replies and votes
export async function removeForumPost(id: string) {
  await api.delete(postUrl(id))
}

export async function removeForumComment(id: string) {
  await api.delete(`/admin/forum/comments/${encodeURIComponent(id)}`)
}
