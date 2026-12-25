import { useQuery } from '@tanstack/react-query'
import { getSubmissions } from '../api/adminGalleryApi'
import { REVIEWS_PAGE_SIZE } from '../constants/galleryLimits'
import type { SubmissionListParams } from '../types/adminGallery'
import { galleryKeys } from './galleryKeys'

// Keeps showing the last page while the next one loads, but never rows of another tab
export function useGallerySubmissions(params: SubmissionListParams) {
  return useQuery({
    queryKey: galleryKeys.adminList(params),
    queryFn: ({ signal }) => getSubmissions(params, signal),
    // Couples and other admins change this list, so load it again on every visit
    staleTime: 0,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[3].status === params.status ? previous : undefined,
  })
}

// How many posts wait for a review; undefined = not loaded.
// Same query as the first Waiting page, so that tab needs no extra request
export function useWaitingCount() {
  return useGallerySubmissions({ status: 'PENDING', page: 0, size: REVIEWS_PAGE_SIZE }).data
    ?.totalElements
}
