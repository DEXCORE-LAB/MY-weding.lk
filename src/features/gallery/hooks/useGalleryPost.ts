import { skipToken, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getGalleryPost } from '../api/galleryApi'
import { galleryKeys } from './galleryKeys'

// Retrying won't make a missing post appear
function shouldRetry(failureCount: number, error: Error) {
  const status = getErrorStatus(error)
  if (status !== undefined && status >= 400 && status < 500) return false
  return failureCount < 1
}

// id is undefined when the URL id isn't a valid number: no request is made
export function useGalleryPost(id: number | undefined) {
  return useQuery({
    // 0 is never a real id; skipToken means it's never fetched anyway
    queryKey: galleryKeys.detail(id ?? 0),
    queryFn: id === undefined ? skipToken : ({ signal }) => getGalleryPost(id, signal),
    retry: shouldRetry,
  })
}
