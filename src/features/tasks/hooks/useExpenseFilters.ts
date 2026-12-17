import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

type Options = {
  // true = no new history entry
  replace?: boolean
}

// URL page is 1-based, the API is 0-based; anything odd means page 1
function parsePage(value: string | null) {
  return value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) - 1 : 0
}

// Category and page live in the URL (?category=12&page=2), so refresh and Back keep them.
// An id that isn't one of the couple's categories counts as "All categories"
export function useExpenseFilters(categoryIds: number[]) {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  const categoryId = categoryIds.find((id) => String(id) === rawCategory) ?? null
  const page = parsePage(searchParams.get('page'))

  // Always back to page 1
  const setCategory = useCallback(
    (next: number | null, { replace }: Options = {}) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          params.delete('page')
          if (next === null) params.delete('category')
          else params.set('category', String(next))
          return params
        },
        { preventScrollReset: true, replace },
      )
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (next: number, { replace }: Options = {}) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          if (next === 0) params.delete('page')
          else params.set('page', String(next + 1))
          return params
        },
        { preventScrollReset: true, replace },
      )
    },
    [setSearchParams],
  )

  return { categoryId, page, setCategory, setPage }
}
