import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import type { GalleryVersionStatus } from '../types/coupleGallery'

const DEFAULT_STATUS: GalleryVersionStatus = 'PENDING'

function parseStatus(raw: string | null): GalleryVersionStatus {
  return raw === 'APPROVED' || raw === 'REJECTED' ? raw : DEFAULT_STATUS
}

// URL page is 1-based, the API is 0-based; bad values mean page 1
function parsePage(raw: string | null) {
  const page = raw !== null && /^\d+$/.test(raw) ? Number(raw) : 1
  return page >= 1 ? page - 1 : 0
}

// The list's query string; Waiting and page 1 are left out
export function reviewListSearch(status: GalleryVersionStatus, page = 0) {
  const params = new URLSearchParams()
  if (status !== DEFAULT_STATUS) params.set('status', status)
  if (page > 0) params.set('page', String(page + 1))
  const search = params.toString()
  return search ? `?${search}` : ''
}

// Tab and page live in the URL, so Back and refresh keep them
export function useReviewListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = parseStatus(searchParams.get('status'))
  const page = parsePage(searchParams.get('page'))

  const setPage = useCallback(
    (nextPage: number, options?: { replace?: boolean }) => {
      setSearchParams(new URLSearchParams(reviewListSearch(status, nextPage)), options)
    },
    [setSearchParams, status],
  )

  return { status, page, setPage }
}
