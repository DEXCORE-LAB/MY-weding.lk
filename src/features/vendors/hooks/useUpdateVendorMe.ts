import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { updateVendorMe } from '../api/packagesApi'
import { vendorKeys } from './vendorKeys'

// Saves the vendor's business profile (SMW-121)
export function useUpdateVendorMe() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const meKey = vendorKeys.me(user?.id ?? null)

  return useMutation({
    mutationFn: updateVendorMe,
    onSuccess: async (saved) => {
      // A load still on its way could bring the old profile back
      await queryClient.cancelQueries({ queryKey: meKey })
      queryClient.setQueryData(meKey, saved)
      // The directory and public profile show the district, description and contacts
      void queryClient.invalidateQueries({ queryKey: vendorKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: vendorKeys.details() })
    },
  })
}
