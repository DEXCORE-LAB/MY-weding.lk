import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveCouplePost } from '../api/coupleGalleryApi'
import { galleryKeys } from './galleryKeys'

export function useSavePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveCouplePost,
    onSuccess: async (saved) => {
      // A load still on its way could bring the old post back
      await queryClient.cancelQueries({ queryKey: galleryKeys.couplePost() })
      queryClient.setQueryData(galleryKeys.couplePost(), saved)
    },
  })
}
