import type { AdminForumPostListParams, ForumCommentListParams } from '../types/forum'

// Query keys for the admin pages, apart from the public forum
export const adminForumKeys = {
  all: ['admin-forum'] as const,
  lists: () => [...adminForumKeys.all, 'list'] as const,
  list: ({ visibility, category, q, page, size }: AdminForumPostListParams) =>
    [...adminForumKeys.lists(), { visibility, category, q, page, size }] as const,
  // One post with its replies
  detail: (id: string) => [...adminForumKeys.all, 'detail', id] as const,
  post: (id: string) => [...adminForumKeys.detail(id), 'post'] as const,
  commentPages: (id: string) => [...adminForumKeys.detail(id), 'comments'] as const,
  comments: (id: string, { page, size }: ForumCommentListParams) =>
    [...adminForumKeys.commentPages(id), { page, size }] as const,
}
