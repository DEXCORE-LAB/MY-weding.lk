import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deletePortfolioPhoto } from '../api/portfolioApi'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { vendorKeys } from './vendorKeys'

// Problems we handle ourselves; anything else is thrown (the dialog shows it)
type Outcome = 'done' | 'gone' | 'not-approved'

async function run(photoId: number): Promise<Outcome> {
  try {
    await deletePortfolioPhoto(photoId)
    return 'done'
  } catch (error) {
    // Deleted in another tab
    if (getErrorStatus(error) === 404) return 'gone'
    if (getErrorCode(error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) return 'not-approved'
    throw error
  }
}

// vendorId: the list uses the public portfolio key, so the public profile updates too
export function useDeletePortfolioPhoto(vendorId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: run,
    onSuccess: async (outcome) => {
      if (outcome === 'done') notify.success('Photo deleted')
      else if (outcome === 'gone') notify.error('This photo no longer exists.')
      else notify.error("Your vendor account isn't approved right now.")
      // Awaited, so the grid is already up to date when the dialog closes
      await queryClient.invalidateQueries({ queryKey: vendorKeys.portfolio(vendorId) })
    },
  })
}
