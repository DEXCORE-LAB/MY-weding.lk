import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { deletePackage, publishPackage, unpublishPackage } from '../api/packagesApi'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import type { OwnPackage } from '../types/package'
import { packageKeys } from './packageKeys'
import { vendorKeys } from './vendorKeys'

// Problems we handle ourselves; anything else is thrown to the caller
type Outcome = 'done' | 'gone' | 'locked' | 'not-approved'

async function run(action: () => Promise<unknown>): Promise<Outcome> {
  try {
    await action()
    return 'done'
  } catch (error) {
    // Deleted somewhere else (or another vendor's id)
    if (getErrorStatus(error) === 404) return 'gone'
    const code = getErrorCode(error)
    if (code === PACKAGE_ERROR_CODES.PACKAGE_LOCKED) return 'locked'
    if (code === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) return 'not-approved'
    throw error
  }
}

type Options = {
  // The card or its Delete button is about to go, so the page moves the focus
  onListChange: () => void
}

// Publish, unpublish and delete for one package
export function usePackageActions(ownPackage: OwnPackage, { onListChange }: Options) {
  const queryClient = useQueryClient()
  const { id, name } = ownPackage

  const finish = async (outcome: Outcome, successText: string, removesCard = false) => {
    if (outcome === 'done') notify.success(successText)
    else if (outcome === 'gone') notify.error('This package no longer exists.')
    else if (outcome === 'locked') {
      notify.error(`"${name}" now has a confirmed booking, so it can't be deleted.`)
    } else notify.error("Your vendor account isn't approved right now.")

    if (outcome === 'gone' || outcome === 'locked' || (outcome === 'done' && removesCard)) {
      onListChange()
    }
    // Public profiles and the directory show "From LKR x", so they may change too
    void queryClient.invalidateQueries({ queryKey: vendorKeys.all })
    void queryClient.invalidateQueries({ queryKey: packageKeys.compares() })
    // Awaited, so the list is already up to date when a dialog closes
    await queryClient.invalidateQueries({ queryKey: packageKeys.own() })
  }

  const publish = useMutation({
    mutationFn: () => run(() => publishPackage(id)),
    onSuccess: (outcome) => finish(outcome, `"${name}" published`),
  })

  const unpublish = useMutation({
    mutationFn: () => run(() => unpublishPackage(id)),
    onSuccess: (outcome) => finish(outcome, `"${name}" unpublished`),
  })

  const remove = useMutation({
    mutationFn: () => run(() => deletePackage(id)),
    onSuccess: (outcome) => finish(outcome, `"${name}" deleted`, true),
  })

  const busy = publish.isPending || unpublish.isPending || remove.isPending

  return { publish, unpublish, remove, busy }
}
