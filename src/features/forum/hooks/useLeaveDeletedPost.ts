import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { notify } from '../../../lib/notify'
import { forumKeys } from './forumKeys'

// Back to the list the user came from, after deleting a post or finding it gone (deleted or hidden)
export function useLeaveDeletedPost(postId: string, backTo: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return (reason: 'deleted' | 'alreadyGone') => {
    // Removed, not refetched, so the deleted post never flashes in the list
    queryClient.removeQueries({ queryKey: forumKeys.lists() })
    // Only marked old: refetching now would show "not found" just before we leave
    void queryClient.invalidateQueries({ queryKey: forumKeys.detail(postId), refetchType: 'none' })
    if (reason === 'deleted') notify.success('Post deleted')
    else notify.error('This post is no longer available')
    // replace: the browser's Back shouldn't land on a deleted post
    void navigate(backTo, { replace: true })
  }
}
