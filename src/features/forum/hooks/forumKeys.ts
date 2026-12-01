import type { ForumPostListParams } from '../types/forum'

// Query keys for the forum
export const forumKeys = {
  all: ['forum'] as const,
  lists: () => [...forumKeys.all, 'list'] as const,
  list: ({ category, q, page, size }: ForumPostListParams) =>
    [...forumKeys.lists(), { category, q, page, size }] as const,
}
