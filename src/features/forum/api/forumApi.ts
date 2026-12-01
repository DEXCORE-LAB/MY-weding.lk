import { AxiosError } from 'axios'
import type { PageResponse } from '../../../types/page'
import type { ForumPostListParams, ForumPostSummary } from '../types/forum'
import { MOCK_FORUM_POSTS } from './mockForumPosts'

const MOCK_DELAY_MS = 400
const MOCK_SLOW_DELAY_MS = 3000

type MockMode = 'error' | 'empty' | 'slow'

// Dev only: set localStorage 'forumMock' to error, empty or slow
function getMockMode(): MockMode | null {
  if (!import.meta.env.DEV) return null
  try {
    const mode = localStorage.getItem('forumMock')
    return mode === 'error' || mode === 'empty' || mode === 'slow' ? mode : null
  } catch {
    // localStorage can be blocked
    return null
  }
}

// Fake delay, stops if the query is cancelled
function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(signal.reason)
      },
      { once: true },
    )
  })
}

function matchesSearch(post: ForumPostSummary, q: string) {
  const text = `${post.title} ${post.excerpt}`.toLowerCase()
  return text.includes(q.toLowerCase())
}

// Pages like Spring does
function toPage(all: ForumPostSummary[], page: number, size: number): PageResponse<ForumPostSummary> {
  const totalElements = all.length
  const totalPages = Math.ceil(totalElements / size)
  return {
    content: all.slice(page * size, page * size + size),
    page,
    size,
    totalElements,
    totalPages,
    last: page >= totalPages - 1,
  }
}

// TODO(M5): swap for api.get('/forum/posts', { params }) in SMW-83
export async function getForumPosts(
  { category, q, page, size }: ForumPostListParams,
  signal?: AbortSignal,
) {
  const mode = getMockMode()
  await wait(mode === 'slow' ? MOCK_SLOW_DELAY_MS : MOCK_DELAY_MS, signal)

  // Looks like the server is down
  if (mode === 'error') throw new AxiosError('Network Error', AxiosError.ERR_NETWORK)
  if (mode === 'empty') return toPage([], page, size)

  const search = q?.trim() ?? ''
  const posts = MOCK_FORUM_POSTS.filter(
    (post) => (!category || post.category === category) && (!search || matchesSearch(post, search)),
  ).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

  return toPage(posts, page, size)
}
