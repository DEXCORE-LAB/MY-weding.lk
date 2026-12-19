import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import {
  filterToStatus,
  parseGuestFilter,
  parseSide,
  type GuestFilter,
} from '../constants/guestFilters'
import type { GuestListParams, GuestSide } from '../types/guest'

type Options = {
  // true = no new history entry
  replace?: boolean
}

// Backend limit for search
export const SEARCH_MAX = 100

// URL page is 1-based, the API is 0-based; anything odd means page 1
function parsePage(value: string | null) {
  return value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) - 1 : 0
}

function parseId(value: string | null) {
  return value !== null && /^[1-9]\d{0,15}$/.test(value) ? Number(value) : null
}

function parseSearch(value: string | null) {
  const text = value?.trim().slice(0, SEARCH_MAX) ?? ''
  return text === '' ? null : text
}

// Search, filters and page live in the URL (?q=perera&status=maybe&side=bride&household=3&page=2),
// so refresh and Back keep them. A household that isn't the couple's gives 404 from the API
export function useGuestFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = parseSearch(searchParams.get('q'))
  const filter = parseGuestFilter(searchParams.get('status'))
  const side = parseSide(searchParams.get('side'))
  const householdId = parseId(searchParams.get('household'))
  const page = parsePage(searchParams.get('page'))

  // null removes a param. Any change except the page goes back to page 1
  const update = useCallback(
    (changes: Record<string, string | null>, { replace }: Options = {}) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          if (!('page' in changes)) params.delete('page')
          for (const [key, value] of Object.entries(changes)) {
            if (value === null) params.delete(key)
            else params.set(key, value)
          }
          return params
        },
        { preventScrollReset: true, replace },
      )
    },
    [setSearchParams],
  )

  const setSearch = useCallback((next: string | null) => update({ q: next }), [update])

  const setFilter = useCallback(
    (next: GuestFilter) => update({ status: next === 'all' ? null : next }),
    [update],
  )

  const setSide = useCallback(
    (next: GuestSide | null) => update({ side: next?.toLowerCase() ?? null }),
    [update],
  )

  const setHousehold = useCallback(
    (next: number | null, options?: Options) =>
      update({ household: next === null ? null : String(next) }, options),
    [update],
  )

  const setPage = useCallback(
    (next: number, options?: Options) =>
      update({ page: next === 0 ? null : String(next + 1) }, options),
    [update],
  )

  const clearAll = useCallback(
    () => update({ q: null, status: null, side: null, household: null }),
    [update],
  )

  const params: GuestListParams = useMemo(
    () => ({ page, search, side, rsvpStatus: filterToStatus(filter), householdId }),
    [page, search, side, filter, householdId],
  )

  const hasFilters = search !== null || filter !== 'all' || side !== null || householdId !== null

  return {
    params,
    filter,
    hasFilters,
    setSearch,
    setFilter,
    setSide,
    setHousehold,
    setPage,
    clearAll,
  }
}
