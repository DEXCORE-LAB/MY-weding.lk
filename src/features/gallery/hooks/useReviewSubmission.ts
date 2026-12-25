import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { approveSubmission, rejectSubmission } from '../api/adminGalleryApi'
import type { RejectPostRequest } from '../types/adminGallery'
import { galleryKeys } from './galleryKeys'

// 404: the couple edited or deleted the post. 409: another admin was first
export function isNoLongerWaiting(error: unknown) {
  const status = getErrorStatus(error)
  return (
    status === 404 || (status === 409 && getErrorCode(error) === 'GALLERY_ALREADY_REVIEWED')
  )
}

// Approve or reject exactly this version. An edit has another id, so it can't be approved unseen
export function useReviewSubmission(submissionId: number) {
  const queryClient = useQueryClient()

  // Call it before going back to the list
  const forgetLists = useCallback(() => {
    // Removed, not only marked old: the list must never show the old rows or count first
    queryClient.removeQueries({ queryKey: galleryKeys.adminLists() })
    // The public gallery may have changed too
    void queryClient.invalidateQueries({ queryKey: galleryKeys.lists() })
    void queryClient.invalidateQueries({ queryKey: galleryKeys.details() })
  }, [queryClient])

  const approve = useCallback(() => approveSubmission(submissionId), [submissionId])

  const reject = useCallback(
    (body: RejectPostRequest) => rejectSubmission(submissionId, body),
    [submissionId],
  )

  return { approve, reject, forgetLists }
}
