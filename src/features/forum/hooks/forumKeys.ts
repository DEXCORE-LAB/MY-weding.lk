import type { ForumCommentListParams, ForumPostListParams } from '../types/forum'

// Query keys for the forum
export const forumKeys = {
  all: ['forum'] as const,
  lists: () => [...forumKeys.all, 'list'] as const,
  list: ({ category, q, page, size }: ForumPostListParams) =>
    [...forumKeys.lists(), { category, q, page, size }] as const,
  details: () => [...forumKeys.all, 'detail'] as const,
  detail: (id: string) => [...forumKeys.details(), id] as const,
  // The post itself, per viewer (myVote differs), so logging in never shows another user's vote
  post: (id: string, viewerId: number | null) =>
    [...forumKeys.detail(id), 'post', { viewerId }] as const,
  // Under the thread, so one invalidate refreshes both
  comments: (id: string, { page, size }: ForumCommentListParams) =>
    [...forumKeys.detail(id), 'comments', { page, size }] as const,
}
