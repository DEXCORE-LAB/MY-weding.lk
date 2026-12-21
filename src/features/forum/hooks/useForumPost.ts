import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { getForumPost } from '../api/forumApi'
import { forumKeys } from './forumKeys'
import { retryUnlessNotFound } from './retryUnlessNotFound'

// One thread; unknown or malformed id -> 404 error (check with getErrorStatus)
export function useForumPost(id: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: forumKeys.post(id ?? '', user?.id ?? null),
    queryFn: ({ signal }) => getForumPost(id!, signal),
    enabled: !!id,
    retry: retryUnlessNotFound,
  })
}
