import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { isDistrict } from '../../../constants/districts'
import type { VendorFilters, VendorListFilters } from '../types/vendor'

const PRICE_DEBOUNCE_MS = 400

// Category codes look like WEDDING_ASTROLOGER
const CATEGORY_PATTERN = /^[A-Z][A-Z_]*$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function parsePrice(raw: string | null) {
  if (raw === null || raw.trim() === '') return undefined
  const price = Number(raw)
  return Number.isFinite(price) && price >= 0 ? price : undefined
}

function isValidPrice(price?: number) {
  return price !== undefined && Number.isFinite(price) && price >= 0
}

function parseDate(raw: string | null) {
  if (raw === null || !DATE_PATTERN.test(raw)) return undefined
  return Number.isNaN(new Date(raw).getTime()) ? undefined : raw
}

// URL -> filters; anything invalid is just ignored
function parseFilters(params: URLSearchParams): VendorFilters {
  const category = params.get('category') ?? ''
  const district = params.get('district') ?? ''

  return {
    category: CATEGORY_PATTERN.test(category) ? category : undefined,
    district: isDistrict(district) ? district : undefined,
    minPrice: parsePrice(params.get('minPrice')),
    maxPrice: parsePrice(params.get('maxPrice')),
    date: parseDate(params.get('date')),
  }
}

// URL page is 1-based, the API is 0-based; bad values mean page 1
function parsePage(params: URLSearchParams) {
  const raw = params.get('page') ?? ''
  const page = /^\d+$/.test(raw) ? Number(raw) : 1
  return page >= 1 ? page - 1 : 0
}

// filters + 0-based page -> URL; page 1 and empty filters are left out
function toSearchParams(filters: VendorFilters, page: number) {
  const params = new URLSearchParams()
  if (filters.category) params.set('category', filters.category)
  if (filters.district) params.set('district', filters.district)
  if (isValidPrice(filters.minPrice)) params.set('minPrice', String(filters.minPrice))
  if (isValidPrice(filters.maxPrice)) params.set('maxPrice', String(filters.maxPrice))
  if (filters.date) params.set('date', filters.date)
  if (page > 0) params.set('page', String(page + 1))
  return params
}

// Only what the backend should get: no date, no max below min (avoids its 400)
function toApiFilters({ category, district, minPrice, maxPrice }: VendorFilters): VendorListFilters {
  const rangeIsWrong = minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice
  return { category, district, minPrice, maxPrice: rangeIsWrong ? undefined : maxPrice }
}

function onlyPricesChanged(a: VendorFilters, b: VendorFilters) {
  return a.category === b.category && a.district === b.district && a.date === b.date
}

// Vendor directory filters, kept in the URL so Back, reload and shared links work
export function useVendorFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlKey = searchParams.toString()
  const filters = parseFilters(searchParams)
  const page = parsePage(searchParams)

  // What the sidebar shows; prices land here first and reach the URL after the debounce
  const [draft, setDraft] = useState<VendorFilters>(filters)
  const [syncedKey, setSyncedKey] = useState(urlKey)
  // URL changed from outside (Back, Reset, a link): show what the URL says
  if (syncedKey !== urlKey) {
    setSyncedKey(urlKey)
    setDraft(filters)
  }

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // A pending price write must not overwrite a newer URL (e.g. after Back)
  useEffect(() => () => clearTimeout(timer.current), [urlKey])

  // Any filter change goes back to page 1
  const commit = (next: VendorFilters) => {
    clearTimeout(timer.current)
    const params = toSearchParams(next, 0)
    if (params.toString() === urlKey) return
    setSearchParams(params, { preventScrollReset: true })
  }

  const setFilters = (next: VendorFilters) => {
    setDraft(next)
    if (onlyPricesChanged(draft, next)) {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => commit(next), PRICE_DEBOUNCE_MS)
    } else {
      commit(next)
    }
  }

  // 0-based page; replace = no new history entry (used when fixing a page past the end)
  const setPage = (nextPage: number, options?: { replace?: boolean }) => {
    clearTimeout(timer.current)
    setSearchParams(toSearchParams(filters, nextPage), {
      preventScrollReset: true,
      replace: options?.replace,
    })
  }

  const reset = () => {
    clearTimeout(timer.current)
    setDraft({})
    if (urlKey !== '') setSearchParams(new URLSearchParams(), { preventScrollReset: true })
  }

  return {
    filters, // from the URL
    draft, // for FilterSidebar's value
    apiFilters: toApiFilters(filters),
    page, // 0-based
    setFilters,
    setPage,
    reset,
  }
}
