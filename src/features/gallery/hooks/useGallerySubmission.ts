import { skipToken, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getSubmission } from '../api/adminGalleryApi'
import { galleryKeys } from './galleryKeys'

// undefined = a bad id in the URL, nothing is requested
export function useGallerySubmission(id: number | undefined) {
  return useQuery({
    queryKey: galleryKeys.adminDetail(id ?? 0),
    queryFn: id === undefined ? skipToken : ({ signal }) => getSubmission(id, signal),
    // Never shown from memory: a decided version must not come back with its buttons
    staleTime: 0,
    gcTime: 0,
    // A 404 won't change on a second try
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
  })
}
