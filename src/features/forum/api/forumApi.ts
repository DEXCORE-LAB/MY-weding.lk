import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  CreateForumCommentRequest,
  CreateForumPostRequest,
  ForumComment,
  ForumCommentListParams,
  ForumPostDetail,
  ForumPostListParams,
  ForumPostSummary,
  ForumVoteResponse,
  ForumVoteValue,
  MyForumPostListParams,
  UpdateForumCommentRequest,
  UpdateForumPostRequest,
} from '../types/forum'

function postUrl(id: string) {
  return `/forum/posts/${encodeURIComponent(id)}`
}

function commentUrl(id: string) {
  return `/forum/comments/${encodeURIComponent(id)}`
}

// Login needed (couples and vendors); returns the new post
export async function createForumPost(body: CreateForumPostRequest) {
  const { data } = await api.post<ForumPostDetail>('/forum/posts', body)
  return data
}

export async function createForumComment(id: string, body: CreateForumCommentRequest) {
  const { data } = await api.post<ForumComment>(`${postUrl(id)}/comments`, body)
  return data
}

// Own posts and comments only: 403 for someone else's, 404 when already deleted
export async function updateForumPost(id: string, body: UpdateForumPostRequest) {
  const { data } = await api.put<ForumPostDetail>(postUrl(id), body)
  return data
}

// Also deletes its comments and votes
export async function deleteForumPost(id: string) {
  await api.delete(postUrl(id))
}

export async function updateForumComment(id: string, body: UpdateForumCommentRequest) {
  const { data } = await api.put<ForumComment>(commentUrl(id), body)
  return data
}

export async function deleteForumComment(id: string) {
  await api.delete(commentUrl(id))
}

// Replaces any earlier vote
export async function voteOnForumPost(id: string, value: ForumVoteValue) {
  const { data } = await api.put<ForumVoteResponse>(`${postUrl(id)}/vote`, { value })
  return data
}

// 204, fine if there was no vote
export async function removeForumVote(id: string) {
  await api.delete(`${postUrl(id)}/vote`)
}

// Newest first; page is 0-based (the URL's 1-based page is converted in useForumFilters)
export async function getForumPosts(
  { category, q, page, size }: ForumPostListParams,
  signal?: AbortSignal,
) {
  // undefined params are left out of the query string
  const { data } = await api.get<PageResponse<ForumPostSummary>>('/forum/posts', {
    params: { category, q, page, size },
    signal,
  })
  return data
}

// The logged-in user's own posts, newest first (couples and vendors)
export async function getMyForumPosts(
  { page, size }: MyForumPostListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<ForumPostSummary>>('/me/forum/posts', {
    params: { page, size },
    signal,
  })
  return data
}

// Unknown or malformed id -> 404
export async function getForumPost(id: string, signal?: AbortSignal) {
  const { data } = await api.get<ForumPostDetail>(`/forum/posts/${encodeURIComponent(id)}`, {
    signal,
  })
  return data
}

// Oldest first; page is 0-based; unknown thread -> 404
export async function getForumComments(
  id: string,
  { page, size }: ForumCommentListParams,
  signal?: AbortSignal,
) {
  const { data } = await api.get<PageResponse<ForumComment>>(
    `/forum/posts/${encodeURIComponent(id)}/comments`,
    { params: { page, size }, signal },
  )
  return data
}
