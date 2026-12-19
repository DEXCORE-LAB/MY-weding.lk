import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPackage } from '../api/packagesApi'
import { packageKeys } from './packageKeys'

// A draft isn't public yet, so only the vendor's own list needs reloading
export function useCreatePackage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPackage,
    // Awaited, so the list already has the draft when the page goes back to it
    onSuccess: () => queryClient.invalidateQueries({ queryKey: packageKeys.own() }),
  })
}
