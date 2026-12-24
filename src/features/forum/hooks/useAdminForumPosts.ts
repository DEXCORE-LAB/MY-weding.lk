import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAdminForumPosts } from '../api/adminForumApi'
import type { AdminForumPostListParams } from '../types/forum'
import { adminForumKeys } from './adminForumKeys'

// staleTime 0: new posts can come at any time
export function useAdminForumPosts(params: AdminForumPostListParams) {
  return useQuery({
    queryKey: adminForumKeys.list(params),
    queryFn: ({ signal }) => getAdminForumPosts(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}
