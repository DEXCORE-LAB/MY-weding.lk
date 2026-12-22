import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import {
  DEFAULT_APPLICATION_FILTER,
  isApplicationFilter,
} from '../constants/vendorApplications'
import type { ApplicationFilter } from '../types/vendorApplication'

// URL page is 1-based (like /vendors), the API is 0-based; bad values mean page 1
function parsePage(raw: string | null) {
  const page = raw !== null && /^\d+$/.test(raw) ? Number(raw) : 1
  return page >= 1 ? page - 1 : 0
}

// Builds the list's query string; the default tab and page 1 are left out.
// id = the application open in the side panel
export function applicationListSearch(status: ApplicationFilter, page = 0, id?: number) {
  const params = new URLSearchParams()
  if (status !== DEFAULT_APPLICATION_FILTER) params.set('status', status)
  if (page > 0) params.set('page', String(page + 1))
  if (id !== undefined) params.set('id', String(id))
  const search = params.toString()
  return search ? `?${search}` : ''
}

// Tab, page and open application live in the URL, so Back and refresh keep them
export function useApplicationListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawStatus = searchParams.get('status')
  const status = isApplicationFilter(rawStatus) ? rawStatus : DEFAULT_APPLICATION_FILTER
  const page = parsePage(searchParams.get('page'))
  const selectedId = searchParams.get('id') ?? undefined

  const setPage = useCallback(
    (nextPage: number, options?: { replace?: boolean }) => {
      setSearchParams(new URLSearchParams(applicationListSearch(status, nextPage)), options)
    },
    [setSearchParams, status],
  )

  return { status, page, selectedId, setPage }
}
