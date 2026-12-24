import { useQuery } from '@tanstack/react-query'
import { getCouplePost } from '../api/coupleGalleryApi'
import { galleryKeys } from './galleryKeys'

// Couples only: pass enabled = false for everyone else
export function useCouplePost({ enabled = true } = {}) {
  return useQuery({
    queryKey: galleryKeys.couplePost(),
    queryFn: ({ signal }) => getCouplePost(signal),
    enabled,
    // An admin may have reviewed it since the last visit
    refetchOnMount: 'always',
  })
}
