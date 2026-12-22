import { useQuery } from '@tanstack/react-query'
import { getMe } from '../api/authApi'

// The full account; useAuth only keeps what every page needs
export function useMe() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getMe,
    // The email may have been verified since the last visit
    refetchOnMount: 'always',
  })
}
