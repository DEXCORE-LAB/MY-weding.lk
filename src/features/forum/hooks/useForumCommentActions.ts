import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteForumComment, updateForumComment } from '../api/forumApi'
import type { UpdateForumCommentRequest } from '../types/forum'
import { refreshForumThread } from './refreshForumThread'

// Edit or delete one of your own comments. A 404 (already deleted) reloads the replies too
export function useForumCommentActions(postId: string, commentId: string) {
  const queryClient = useQueryClient()
  const onSuccess = () => refreshForumThread(queryClient, postId)
  const onError = (error: unknown) =>
    getErrorStatus(error) === 404 ? refreshForumThread(queryClient, postId) : undefined

  const update = useMutation({
    mutationFn: (body: UpdateForumCommentRequest) => updateForumComment(commentId, body),
    onSuccess,
    onError,
  })
  const remove = useMutation({
    mutationFn: () => deleteForumComment(commentId),
    onSuccess,
    onError,
  })

  return { update, remove }
}
