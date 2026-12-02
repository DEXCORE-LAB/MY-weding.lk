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
