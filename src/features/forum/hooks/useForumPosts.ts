import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getForumPosts } from '../api/forumApi'
import type { ForumPostListParams } from '../types/forum'
import { forumKeys } from './forumKeys'

// Keeps old results on screen while the next page loads
export function useForumPosts(params: ForumPostListParams) {
  return useQuery({
    queryKey: forumKeys.list(params),
    queryFn: ({ signal }) => getForumPosts(params, signal),
    placeholderData: keepPreviousData,
  })
}
