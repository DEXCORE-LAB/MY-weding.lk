import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deleteCouplePost } from '../api/coupleGalleryApi'
import type { CoupleGalleryPost } from '../types/coupleGallery'
import { galleryKeys } from './galleryKeys'

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      try {
        await deleteCouplePost()
      } catch (error) {
        // Already deleted in another tab: that's what they wanted
        if (getErrorStatus(error) !== 404) throw error
      }
    },
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: galleryKeys.couplePost() })
      queryClient.setQueryData<CoupleGalleryPost>(
        galleryKeys.couplePost(),
        (post) =>
          post && { ...post, postId: null, published: null, submission: null, unusedPhotos: [] },
      )
      // The public list and the post's own page may still show it
      void queryClient.invalidateQueries({ queryKey: galleryKeys.all })
    },
  })
}
