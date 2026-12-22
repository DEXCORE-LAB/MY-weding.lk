import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { submitRsvp } from '../api/rsvpApi'
import { isGuestsChanged, RSVP_CLOSED } from '../constants/rsvpErrorCodes'
import type { RsvpSubmitRequest } from '../types/rsvp'
import { rsvpKeys } from './rsvpKeys'

export function useSubmitRsvp(token: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: RsvpSubmitRequest) => submitRsvp(token, body),
    // PUT returns the updated invitation, so put it straight into the cache (no refetch)
    onSuccess: (invitation) => {
      queryClient.setQueryData(rsvpKeys.detail(token), invitation)
    },
    // The page is out of date (closed, guests changed or link replaced): reload it first,
    // so the form's catch runs when the new state is already on screen
    onError: async (error) => {
      const code = getErrorCode(error)
      if (code === RSVP_CLOSED || isGuestsChanged(code) || getErrorStatus(error) === 404) {
        await queryClient.invalidateQueries({ queryKey: rsvpKeys.detail(token) })
      }
    },
  })
}
