import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  approveVendorApplication,
  rejectVendorApplication,
} from '../api/vendorApplicationsApi'
import { ADMIN_ERROR_CODES } from '../constants/adminErrorCodes'
import type { RejectApplicationRequest } from '../types/vendorApplication'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { vendorApplicationKeys } from './vendorApplicationKeys'

// Review errors the page handles itself; anything else stays with the form or dialog
export type ReviewProblem = 'already-reviewed' | 'status-conflict' | 'not-found'

export function getReviewProblem(error: unknown): ReviewProblem | null {
  const status = getErrorStatus(error)
  const code = getErrorCode(error)
  if (status === 409 && code === ADMIN_ERROR_CODES.APPLICATION_ALREADY_REVIEWED) {
    return 'already-reviewed'
  }
  if (status === 409 && code === ADMIN_ERROR_CODES.VENDOR_STATUS_CONFLICT) return 'status-conflict'
  if (status === 404) return 'not-found'
  return null
}

// Approve / reject, then reload the lists and this application so the new status shows
export function useReviewApplication(applicationId: number) {
  const queryClient = useQueryClient()

  // Awaited, so the page already shows the new status when the dialog or form closes
  const reload = useCallback(
    () => queryClient.invalidateQueries({ queryKey: vendorApplicationKeys.all }),
    [queryClient],
  )

  const approve = useCallback(async () => {
    const result = await approveVendorApplication(applicationId)
    await reload()
    return result
  }, [applicationId, reload])

  const reject = useCallback(
    async (body: RejectApplicationRequest) => {
      const result = await rejectVendorApplication(applicationId, body)
      await reload()
      return result
    },
    [applicationId, reload],
  )

  return { approve, reject, reload }
}
