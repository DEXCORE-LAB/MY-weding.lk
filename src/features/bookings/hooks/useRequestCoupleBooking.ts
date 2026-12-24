import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestCoupleBooking } from '../api/coupleBookingApi'
import { refreshAfterBooking } from './coupleBookingKeys'

export function useRequestCoupleBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: requestCoupleBooking,
    // After an error too: the task or package may have changed somewhere else
    onSettled: () => {
      void refreshAfterBooking(queryClient)
    },
  })
}
