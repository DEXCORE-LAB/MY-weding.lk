import { useMutation } from '@tanstack/react-query'
import { deleteForumPost } from '../api/forumApi'

// The page leaves the deleted post and clears the cache (useLeaveDeletedPost)
export function useDeleteForumPost(postId: string) {
  return useMutation({ mutationFn: () => deleteForumPost(postId) })
}
