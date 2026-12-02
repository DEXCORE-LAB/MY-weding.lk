import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  ForumComment,
  ForumCommentListParams,
  ForumPostDetail,
  ForumPostListParams,
  ForumPostSummary,
} from '../types/forum'

// Newest first; page is 0-based (the URL's 1-based page is converted in useForumFilters)
export async function getForumPosts(
  { category, q, page, size }: ForumPostListParams,
  signal?: AbortSignal,
) {
  // undefined params are left out of the query string
  const { data } = await api.get<PageResponse<ForumPostSummary>>('/forum/posts', {
    params: { category, q, page, size },
    signal,
  })
  return data
}

// Unknown or malformed id -> 404
export async function getForumPost(id: string, signal?: AbortSignal) {
  const { data } = await api.get<ForumPostDetail>(`/forum/posts/${encodeURIComponent(id)}`, {
    signal,
  })
  return data
}

// Oldest first; page is 0-based; unknown thread -> 404
export async function getForumComments(
  id: string,
  { page, size }: ForumCommentListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<ForumComment>>(
    `/forum/posts/${encodeURIComponent(id)}/comments`,
    { params: { page, size }, signal },
  )
  return data
}
