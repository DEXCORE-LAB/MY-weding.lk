import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { submitRsvp } from '../api/rsvpApi'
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
    // 409 = RSVPs closed while the page was open: reload so the page turns read-only
    onError: (error) => {
      if (getErrorStatus(error) === 409) {
        void queryClient.invalidateQueries({ queryKey: rsvpKeys.detail(token) })
      }
    },
  })
}
