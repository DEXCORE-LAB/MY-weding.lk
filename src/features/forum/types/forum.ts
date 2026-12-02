import type { ForumCategory } from '../constants/forumCategories'

// Admins don't post
export type ForumAuthorRole = 'COUPLE' | 'VENDOR'

// Backend contract (ForumPostSummaryResponse), keep in sync
export type ForumPostSummary = {
  // Mongo id
  id: string
  title: string
  // First ~200 chars, plain text
  excerpt: string
  category: ForumCategory
  authorName: string
  authorRole: ForumAuthorRole
  replyCount: number
  // Can be negative
  voteScore: number
  // ISO date string
  createdAt: string
}

// Query params for GET /forum/posts
export type ForumPostListParams = {
  category?: ForumCategory
  // Search text
  q?: string
  // 0-based
  page: number
  // Max size 50
  size: number
}

// GET /forum/posts/{id}: the summary fields, with the full body instead of the excerpt
export type ForumPostDetail = Omit<ForumPostSummary, 'excerpt'> & {
  // Plain text, can have line breaks
  body: string
}

// One comment of GET /forum/posts/{id}/comments (the backend sends no postId)
export type ForumComment = {
  id: string
  body: string
  authorName: string
  authorRole: ForumAuthorRole
  // ISO date string
  createdAt: string
}

// Query params for GET /forum/posts/{id}/comments
export type ForumCommentListParams = {
  // 0-based
  page: number
  // Max size 50
  size: number
}

// Router state from a list card to the thread, so "Back to forum" keeps the filters
export type ForumThreadLinkState = {
  // e.g. "?category=VENDOR_REVIEWS&page=2"
  listSearch: string
}
