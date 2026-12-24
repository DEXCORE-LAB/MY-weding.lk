import type { QueryClient } from '@tanstack/react-query'
import { forumKeys } from './forumKeys'

// The post, its replies and count, and every list page
export function refreshForumThread(queryClient: QueryClient, postId: string) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: forumKeys.detail(postId) }),
    queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
  ])
}
