import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  hideForumPost,
  removeForumComment,
  removeForumPost,
  showForumPost,
} from '../api/adminForumApi'
import type { AdminForumPostDetail, HideForumPostRequest } from '../types/forum'
import { adminForumKeys } from './adminForumKeys'
import { forumKeys } from './forumKeys'

// Hide, show again and remove. The public forum's cached pages are refreshed too
export function useAdminForumActions(postId: string) {
  const queryClient = useQueryClient()

  // The post, its replies and every list
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: adminForumKeys.detail(postId) }),
      queryClient.invalidateQueries({ queryKey: adminForumKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: forumKeys.all }),
    ])

  // The post is gone and the page is about to leave
  const forgetPost = () => {
    queryClient.removeQueries({ queryKey: adminForumKeys.lists() })
    void queryClient.invalidateQueries({ queryKey: forumKeys.all })
    // Only marked old: refetching now would show "not found" just before we leave
    void queryClient.invalidateQueries({
      queryKey: adminForumKeys.detail(postId),
      refetchType: 'none',
    })
  }

  // Both answer with the new post, so show it right away
  const onVisibilityChanged = (post: AdminForumPostDetail) => {
    queryClient.setQueryData(adminForumKeys.post(postId), post)
    void refresh()
  }

  const hide = useMutation({
    mutationFn: (body: HideForumPostRequest) => hideForumPost(postId, body),
    onSuccess: onVisibilityChanged,
  })
  const show = useMutation({
    mutationFn: () => showForumPost(postId),
    onSuccess: onVisibilityChanged,
  })
  const removePost = useMutation({
    mutationFn: () => removeForumPost(postId),
    onSuccess: forgetPost,
  })
  const removeComment = useMutation({
    mutationFn: (commentId: string) => removeForumComment(commentId),
    onSuccess: refresh,
  })

  return { hide, show, removePost, removeComment, refresh, forgetPost }
}
