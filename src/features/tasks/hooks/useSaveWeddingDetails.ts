import { useMutation, useQueryClient } from '@tanstack/react-query'
import { refreshAfterBooking } from '../../bookings/hooks/coupleBookingKeys'
import { saveWeddingDetails } from '../api/weddingApi'
import { planningKeys } from './planningKeys'

export function useSaveWeddingDetails() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveWeddingDetails,
    onSuccess: async (saved) => {
      // A load still on its way could bring the old details back
      await queryClient.cancelQueries({ queryKey: planningKeys.wedding() })
      queryClient.setQueryData(planningKeys.wedding(), saved)
      // A new date can send accepted bookings, and their tasks, back to the vendor
      void refreshAfterBooking(queryClient)
    },
  })
}
