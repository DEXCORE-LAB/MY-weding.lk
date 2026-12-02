import { useQuery } from '@tanstack/react-query'
import { getForumPost } from '../api/forumApi'
import { forumKeys } from './forumKeys'
import { retryUnlessNotFound } from './retryUnlessNotFound'

// One thread; unknown or malformed id -> 404 error (check with getErrorStatus)
export function useForumPost(id: string | undefined) {
  return useQuery({
    queryKey: forumKeys.detail(id ?? ''),
    queryFn: ({ signal }) => getForumPost(id!, signal),
    enabled: !!id,
    retry: retryUnlessNotFound,
  })
}
