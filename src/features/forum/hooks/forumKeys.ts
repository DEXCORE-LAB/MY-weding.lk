import type {
  ForumCommentListParams,
  ForumPostListParams,
  MyForumPostListParams,
} from '../types/forum'

// Query keys for the forum
export const forumKeys = {
  all: ['forum'] as const,
  lists: () => [...forumKeys.all, 'list'] as const,
  list: ({ category, q, page, size }: ForumPostListParams) =>
    [...forumKeys.lists(), { category, q, page, size }] as const,
  // Under lists(), so every new, edited or deleted post refreshes My posts too
  myList: (userId: number | null, { page, size }: MyForumPostListParams) =>
    [...forumKeys.lists(), 'mine', userId, { page, size }] as const,
  details: () => [...forumKeys.all, 'detail'] as const,
  detail: (id: string) => [...forumKeys.details(), id] as const,
  // Per viewer (myVote and mine differ), so nobody sees another user's vote or edit buttons
  post: (id: string, viewerId: number | null) =>
    [...forumKeys.detail(id), 'post', { viewerId }] as const,
  // One viewer's replies, all pages
  commentPages: (id: string, viewerId: number | null) =>
    [...forumKeys.detail(id), 'comments', viewerId] as const,
  // Under the thread, so one invalidate refreshes both
  comments: (id: string, viewerId: number | null, { page, size }: ForumCommentListParams) =>
    [...forumKeys.commentPages(id, viewerId), { page, size }] as const,
}
