import { useQuery } from '@tanstack/react-query'
import { getAdminForumPost } from '../api/adminForumApi'
import { adminForumKeys } from './adminForumKeys'
import { retryUnlessNotFound } from './retryUnlessNotFound'

// One post, hidden or not; removed or unknown -> 404 error
export function useAdminForumPost(id: string) {
  return useQuery({
    queryKey: adminForumKeys.post(id),
    queryFn: ({ signal }) => getAdminForumPost(id, signal),
    staleTime: 0,
    retry: retryUnlessNotFound,
  })
}
