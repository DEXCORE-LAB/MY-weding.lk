import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import AppToaster from '../../components/ui/AppToaster'
import { queryClient } from '../../lib/queryClient'
import AuthProvider from './AuthProvider'

type AppProvidersProps = {
  children: ReactNode
}

// TODO(M1): add GoogleOAuthProvider
export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
      <AppToaster />
    </QueryClientProvider>
  )
}
