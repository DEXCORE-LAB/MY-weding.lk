import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 min
      retry: 1,
      refetchOnWindowFocus: false,
      // Offline: fail and show the error, don't wait for the connection
      networkMode: 'always',
      // Off by default with 'always'
      refetchOnReconnect: true,
    },
    mutations: {
      networkMode: 'always',
    },
  },
})
