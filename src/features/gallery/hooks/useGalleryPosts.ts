import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getGalleryPosts } from '../api/galleryApi'
import { galleryKeys } from './galleryKeys'

// page is 0-based; keeps showing the last page while the next one loads
export function useGalleryPosts(page: number, size: number) {
  return useQuery({
    queryKey: galleryKeys.list(page, size),
    queryFn: ({ signal }) => getGalleryPosts(page, size, signal),
    placeholderData: keepPreviousData,
  })
}
