import axios from 'axios'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { uploadPortfolioPhoto } from '../api/portfolioApi'
import { PORTFOLIO_ERROR_CODES } from '../constants/portfolioErrorCodes'
import { PORTFOLIO_PHOTO_LIMIT } from '../constants/portfolioLimits'
import { vendorKeys } from './vendorKeys'

type UploadInput = { photo: Blob; caption: string }

// No response at all: the photo may still have been saved (LP)
export function isConnectionBreak(error: unknown) {
  return axios.isAxiosError(error) && !error.response && error.code !== 'ERR_CANCELED'
}

// vendorId: the list uses the public portfolio key, so the public profile updates too.
// Errors are shown by the form; this only reloads the list when it may have changed
export function useUploadPortfolioPhoto(vendorId: number) {
  const queryClient = useQueryClient()
  const reload = () => queryClient.invalidateQueries({ queryKey: vendorKeys.portfolio(vendorId) })

  return useMutation({
    mutationFn: ({ photo, caption }: UploadInput) => uploadPortfolioPhoto(photo, caption),
    onSuccess: async () => {
      notify.success('Photo added')
      // Awaited, so the count and grid are up to date when the form clears
      await reload()
    },
    onError: async (error) => {
      if (getErrorCode(error) === PORTFOLIO_ERROR_CODES.PORTFOLIO_LIMIT_REACHED) {
        notify.error(`You already have ${PORTFOLIO_PHOTO_LIMIT} photos. Delete one to add another.`)
        await reload()
      } else if (isConnectionBreak(error)) {
        await reload()
      }
    },
  })
}
