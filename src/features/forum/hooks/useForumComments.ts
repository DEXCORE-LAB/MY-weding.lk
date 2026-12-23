import { matchQuery, useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { getForumComments } from '../api/forumApi'
import type { ForumCommentListParams } from '../types/forum'
import { forumKeys } from './forumKeys'
import { retryUnlessNotFound } from './retryUnlessNotFound'

// Oldest first. While the next page loads the old one stays on screen, but only for the
// same thread and viewer, so another thread's replies or another user's buttons never flash
export function useForumComments(id: string | undefined, params: ForumCommentListParams) {
  const { user } = useAuth()
  const viewerId = user?.id ?? null
  return useQuery({
    queryKey: forumKeys.comments(id ?? '', viewerId, params),
    queryFn: ({ signal }) => getForumComments(id!, params, signal),
    enabled: !!id,
    placeholderData: (previous, previousQuery) =>
      previousQuery &&
      matchQuery({ queryKey: forumKeys.commentPages(id ?? '', viewerId) }, previousQuery)
        ? previous
        : undefined,
    retry: retryUnlessNotFound,
  })
}
