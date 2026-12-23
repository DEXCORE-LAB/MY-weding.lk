import { useMutation, useQueryClient } from '@tanstack/react-query'
import { planningKeys } from '../../tasks/hooks/planningKeys'
import { requestCoupleBooking } from '../api/coupleBookingApi'
import { coupleBookingKeys } from './coupleBookingKeys'

export function useRequestCoupleBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: requestCoupleBooking,
    // After an error too: the task or package may have changed somewhere else
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: coupleBookingKeys.all })
      void queryClient.invalidateQueries({ queryKey: planningKeys.tasks() })
      void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
    },
  })
}
