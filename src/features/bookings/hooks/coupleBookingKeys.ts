import type { QueryClient } from '@tanstack/react-query'
import { planningKeys } from '../../tasks/hooks/planningKeys'

export const coupleBookingKeys = {
  all: ['couple-bookings'] as const,
}

// Everything a booking changes: the booking, its task, the task list and the budget
export function refreshAfterBooking(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: coupleBookingKeys.all }),
    queryClient.invalidateQueries({ queryKey: planningKeys.tasks() }),
    queryClient.invalidateQueries({ queryKey: planningKeys.budget() }),
  ])
}
