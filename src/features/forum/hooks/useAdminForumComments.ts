import { matchQuery, useQuery } from '@tanstack/react-query'
import { getAdminForumComments } from '../api/adminForumApi'
import type { ForumCommentListParams } from '../types/forum'
import { adminForumKeys } from './adminForumKeys'
import { retryUnlessNotFound } from './retryUnlessNotFound'

// The old page stays while the next one loads, but never another post's replies
export function useAdminForumComments(id: string, params: ForumCommentListParams) {
  return useQuery({
    queryKey: adminForumKeys.comments(id, params),
    queryFn: ({ signal }) => getAdminForumComments(id, params, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery && matchQuery({ queryKey: adminForumKeys.commentPages(id) }, previousQuery)
        ? previous
        : undefined,
    staleTime: 0,
    retry: retryUnlessNotFound,
  })
}
