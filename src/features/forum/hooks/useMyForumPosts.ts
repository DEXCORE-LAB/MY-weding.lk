import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { getMyForumPosts } from '../api/forumApi'
import type { MyForumPostListParams } from '../types/forum'
import { forumKeys } from './forumKeys'

// Keeps the old page on screen while the next one loads
export function useMyForumPosts(params: MyForumPostListParams) {
  const { user } = useAuth()
  return useQuery({
    queryKey: forumKeys.myList(user?.id ?? null, params),
    queryFn: ({ signal }) => getMyForumPosts(params, signal),
    enabled: user !== null,
    placeholderData: keepPreviousData,
  })
}
