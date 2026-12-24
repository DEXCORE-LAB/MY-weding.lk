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
  // The logged-in user's vote; null when logged out or not voted
  myVote: ForumVoteValue | null
}

// Up or down
export type ForumVoteValue = 1 | -1

// POST /forum/posts
export type CreateForumPostRequest = {
  category: ForumCategory
  title: string
  body: string
}

// POST /forum/posts/{id}/comments
export type CreateForumCommentRequest = {
  body: string
}

// PUT /forum/posts/{id}; the category can't be changed
export type UpdateForumPostRequest = Omit<CreateForumPostRequest, 'category'>

// PUT /forum/comments/{id}
export type UpdateForumCommentRequest = CreateForumCommentRequest

// PUT /forum/posts/{id}/vote
export type ForumVoteResponse = {
  score: number
  myVote: ForumVoteValue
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
  // Written by the logged-in user; false when logged out
  mine: boolean
}

// One comment of GET /forum/posts/{id}/comments (the backend sends no postId)
export type ForumComment = {
  id: string
  body: string
  authorName: string
  authorRole: ForumAuthorRole
  // ISO date string
  createdAt: string
  // Written by the logged-in user; false when logged out
  mine: boolean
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
