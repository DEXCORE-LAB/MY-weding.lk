import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { isForumCategory, type ForumCategory } from '../constants/forumCategories'

const SEARCH_DEBOUNCE_MS = 300
export const MAX_SEARCH_LENGTH = 100

export type ForumFilters = {
  category?: ForumCategory
  q?: string
}

// Empty or spaces-only search means no search
function cleanSearch(raw: string | null | undefined) {
  const q = (raw ?? '').trim().slice(0, MAX_SEARCH_LENGTH)
  return q === '' ? undefined : q
}

// URL -> filters; anything invalid is just ignored
function parseFilters(params: URLSearchParams): ForumFilters {
  const category = params.get('category') ?? ''
  return {
    category: isForumCategory(category) ? category : undefined,
    q: cleanSearch(params.get('q')),
  }
}

// URL page is 1-based, the API is 0-based; bad values mean page 1
export function parsePage(params: URLSearchParams) {
  const raw = params.get('page') ?? ''
  const page = /^\d+$/.test(raw) ? Number(raw) : 1
  return page >= 1 ? page - 1 : 0
}

// filters + 0-based page -> URL; page 1 and empty filters are left out
function toSearchParams(filters: ForumFilters, page: number) {
  const params = new URLSearchParams()
  if (filters.category) params.set('category', filters.category)
  if (filters.q) params.set('q', filters.q)
  if (page > 0) params.set('page', String(page + 1))
  return params
}

// Forum category, search and page live in the URL, like the vendor directory.
// keepParam: another URL param of the page (the admin tabs), kept when the filters change
export function useForumFilters(keepParam?: string) {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlKey = searchParams.toString()
  const filters = parseFilters(searchParams)
  const page = parsePage(searchParams)

  const buildParams = (next: ForumFilters, nextPage: number) => {
    const params = toSearchParams(next, nextPage)
    const kept = keepParam && searchParams.get(keepParam)
    if (kept) params.set(keepParam, kept)
    return params
  }

  // What the search box shows; it reaches the URL after the debounce
  const [searchDraft, setSearchDraft] = useState(filters.q ?? '')
  const [syncedKey, setSyncedKey] = useState(urlKey)
  // URL changed (Back, a link, our own write): only overwrite the box if the search differs,
  // so a trailing space isn't eaten while typing
  if (syncedKey !== urlKey) {
    setSyncedKey(urlKey)
    if ((filters.q ?? '') !== (cleanSearch(searchDraft) ?? '')) setSearchDraft(filters.q ?? '')
  }

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // A pending search write must not overwrite a newer URL (e.g. after Back)
  useEffect(() => () => clearTimeout(timer.current), [urlKey])

  // Any filter change goes back to page 1; replace = no new history entry
  const commit = (next: ForumFilters, replace = false) => {
    clearTimeout(timer.current)
    const cleaned = { category: next.category, q: cleanSearch(next.q) }
    if (cleaned.category === filters.category && cleaned.q === filters.q) return
    setSearchParams(buildParams(cleaned, 0), { preventScrollReset: true, replace })
  }

  const setSearch = (text: string) => {
    setSearchDraft(text)
    clearTimeout(timer.current)
    // Typing replaces the entry, so Back doesn't step through every pause
    timer.current = setTimeout(() => commit({ ...filters, q: text }, true), SEARCH_DEBOUNCE_MS)
  }

  // Enter in the search box: no waiting
  const submitSearch = () => commit({ ...filters, q: searchDraft })

  // Keeps whatever is typed in the box, even if the debounce hasn't fired yet
  const setCategory = (category?: ForumCategory) => commit({ category, q: searchDraft })

  // 0-based page; replace = no new history entry (used when fixing a page past the end)
  const setPage = (nextPage: number, options?: { replace?: boolean }) => {
    clearTimeout(timer.current)
    setSearchParams(buildParams(filters, nextPage), {
      preventScrollReset: true,
      replace: options?.replace,
    })
  }

  const reset = () => {
    clearTimeout(timer.current)
    setSearchDraft('')
    if (urlKey !== '') setSearchParams(buildParams({}, 0), { preventScrollReset: true })
  }

  return {
    filters, // from the URL
    searchDraft, // for the search box
    page, // 0-based
    setSearch,
    submitSearch,
    setCategory,
    setPage,
    reset,
  }
}
