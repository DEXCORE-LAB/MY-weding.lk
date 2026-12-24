import { useQuery } from '@tanstack/react-query'
import { getCoupleBookings } from '../api/coupleBookingApi'
import { coupleBookingKeys } from './coupleBookingKeys'

export function useCoupleBookings() {
  return useQuery({
    queryKey: coupleBookingKeys.all,
    queryFn: ({ signal }) => getCoupleBookings(signal),
    // The vendor may have answered since the last visit
    refetchOnMount: 'always',
  })
}
