import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { updateForumPost } from '../api/forumApi'
import type { UpdateForumPostRequest } from '../types/forum'
import { forumKeys } from './forumKeys'
import { refreshForumThread } from './refreshForumThread'

export function useUpdateForumPost(postId: string) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  return useMutation({
    mutationFn: (body: UpdateForumPostRequest) => updateForumPost(postId, body),
    onSuccess: (post) => {
      // Show the saved text right away
      queryClient.setQueryData(forumKeys.post(postId, user?.id ?? null), post)
      return refreshForumThread(queryClient, postId)
    },
  })
}
