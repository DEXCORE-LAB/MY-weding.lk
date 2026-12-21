import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { removeForumVote, voteOnForumPost } from '../api/forumApi'
import type { ForumPostDetail, ForumVoteValue } from '../types/forum'
import { forumKeys } from './forumKeys'

// value null = remove my vote
export function useForumVote(postId: string) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const postKey = forumKeys.post(postId, user?.id ?? null)

  return useMutation({
    mutationFn: async (value: ForumVoteValue | null) => {
      if (value === null) {
        await removeForumVote(postId)
        return null
      }
      return voteOnForumPost(postId, value)
    },
    onSuccess: (result) => {
      // PUT returns the new score, so show it right away
      if (result) {
        queryClient.setQueryData<ForumPostDetail>(postKey, (old) =>
          old ? { ...old, voteScore: result.score, myVote: result.myVote } : old,
        )
      }
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: postKey }),
        queryClient.invalidateQueries({ queryKey: forumKeys.lists() }),
      ])
    },
  })
}
