import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createForumPost } from '../api/forumApi'
import type { CreateForumPostRequest } from '../types/forum'
import { forumKeys } from './forumKeys'

// New post -> every list page may change
export function useCreateForumPost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateForumPostRequest) => createForumPost(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
  })
}
