import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePackage } from '../api/packagesApi'
import type { PackageUpdateRequest } from '../types/package'
import { packageKeys } from './packageKeys'
import { vendorKeys } from './vendorKeys'

type UpdateVariables = {
  id: number
  values: PackageUpdateRequest
}

// Same reloads as publish/unpublish (usePackageActions)
export function useUpdatePackage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, values }: UpdateVariables) => updatePackage(id, values),
    onSuccess: async () => {
      // A published package changes live: profiles, the directory and compare too
      void queryClient.invalidateQueries({ queryKey: vendorKeys.all })
      void queryClient.invalidateQueries({ queryKey: packageKeys.compares() })
      // Awaited, so the list already shows the change when the page goes back to it
      await queryClient.invalidateQueries({ queryKey: packageKeys.own() })
    },
  })
}
