import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createForumComment } from '../api/forumApi'
import type { CreateForumCommentRequest } from '../types/forum'
import { forumKeys } from './forumKeys'

// New reply -> the thread (reply count), its replies and the list's counts
export function useCreateForumComment(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateForumCommentRequest) => createForumComment(postId, body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: forumKeys.detail(postId) }),
        queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
      ]),
  })
}
