import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type { ForumPostListParams, ForumPostSummary } from '../types/forum'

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
