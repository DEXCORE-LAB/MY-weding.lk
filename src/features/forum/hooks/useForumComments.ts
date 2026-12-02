import { useQuery } from '@tanstack/react-query'
import { getForumComments } from '../api/forumApi'
import type { ForumCommentListParams } from '../types/forum'
import { forumKeys } from './forumKeys'
import { retryUnlessNotFound } from './retryUnlessNotFound'

// Oldest first. While the next page loads the old one stays on screen,
// but only for the same thread, so another thread's replies never flash
export function useForumComments(id: string | undefined, params: ForumCommentListParams) {
  const queryKey = forumKeys.comments(id ?? '', params)
  return useQuery({
    queryKey,
    queryFn: ({ signal }) => getForumComments(id!, params, signal),
    enabled: !!id,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === queryKey[2] ? previous : undefined,
    retry: retryUnlessNotFound,
  })
}
