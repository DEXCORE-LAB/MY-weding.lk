import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { createGuest, getGuest, updateGuest } from '../api/guestsApi'
import type { GuestRequest } from '../types/guest'
import { guestKeys } from './guestKeys'

type SaveGuest = {
  // null = add a new one
  id: number | null
  body: GuestRequest
}

// Both mean: deleted somewhere else
export class GuestGoneError extends Error {}
export class HouseholdGoneError extends Error {}

async function checkGuestExists(id: number) {
  try {
    await getGuest(id)
  } catch (error) {
    throw getErrorStatus(error) === 404 ? new GuestGoneError() : error
  }
}

async function saveGuest({ id, body }: SaveGuest) {
  try {
    return await (id === null ? createGuest(body) : updateGuest(id, body))
  } catch (error) {
    if (getErrorStatus(error) !== 404) throw error
    // An edit's 404 can be the guest or the household, with no code to tell them apart
    if (id !== null) await checkGuestExists(id)
    throw new HouseholdGoneError()
  }
}

export function useSaveGuest() {
  const queryClient = useQueryClient()

  // Everything: guest counts on the households and the summary change too
  const refresh = () => queryClient.invalidateQueries({ queryKey: guestKeys.all })

  return useMutation({
    mutationFn: saveGuest,
    // Awaited, so the row is up to date when the modal closes
    onSuccess: refresh,
    // The page is out of date. Not awaited, so the couple sees what happened right away
    onError: (error) => {
      if (error instanceof GuestGoneError || error instanceof HouseholdGoneError) void refresh()
    },
  })
}
