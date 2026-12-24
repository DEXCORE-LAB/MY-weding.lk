import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { cancelCoupleBooking } from '../api/coupleBookingApi'
import type { CoupleBooking } from '../types/coupleBooking'
import { refreshAfterBooking } from './coupleBookingKeys'

export function useCancelCoupleBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    // The vendor answered first: trying again won't help, so it doesn't reach the pop-up
    mutationFn: async (booking: CoupleBooking) => {
      try {
        await cancelCoupleBooking(booking.id)
        return 'cancelled'
      } catch (error) {
        if (getErrorCode(error) === 'BOOKING_STATUS_CHANGE_NOT_ALLOWED') return 'changed'
        if (getErrorStatus(error) === 404) return 'changed'
        throw error
      }
    },

    // Awaited, so the page shows the new status before the pop-up closes
    onSuccess: async (result) => {
      await refreshAfterBooking(queryClient)
      if (result === 'cancelled') notify.success('Booking request cancelled')
      else notify.error('This booking was already changed, so there was nothing to cancel.')
    },
  })
}
