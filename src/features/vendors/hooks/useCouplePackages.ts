import { useQuery } from '@tanstack/react-query'
import { getCouplePackages } from '../api/packagesApi'
import { packageKeys } from './packageKeys'

// Private packages vendors made for the logged-in couple
export function useCouplePackages() {
  return useQuery({
    queryKey: packageKeys.couple(),
    queryFn: ({ signal }) => getCouplePackages(signal),
  })
}
