import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Eye, EyeOff, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { notify } from '../../../lib/notify'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { usePackageActions } from '../hooks/usePackageActions'
import type { OwnPackage } from '../types/package'

type PackageActionsProps = {
  ownPackage: OwnPackage
  onListChange: () => void
  // Optional link shown first in the row (the card's Edit link)
  editLink?: ReactNode
}

function unpublishMessage({ name, visibility }: OwnPackage) {
  return visibility === 'PUBLIC'
    ? `Couples won't see "${name}" until you publish it again. It still counts towards your ${PUBLIC_PACKAGE_LIMIT} packages.`
    : `The couple it was made for won't see "${name}" until you publish it again.`
}

function deleteMessage({ name, visibility }: OwnPackage) {
  const frees = visibility === 'PUBLIC' ? ' It frees one of your package places.' : ''
  return `"${name}" will be removed for good. This can't be undone.${frees}`
}

// Buttons on one of the vendor's package cards
export default function PackageActions({
  ownPackage,
  onListChange,
  editLink,
}: PackageActionsProps) {
  const { publish, unpublish, remove, busy } = usePackageActions(ownPackage, { onListChange })
  const [confirming, setConfirming] = useState<'unpublish' | 'delete' | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  // Disabled buttons lose focus, so give it back to the toggle when it's done
  const refocusToggle = useRef(false)

  useEffect(() => {
    if (busy || !refocusToggle.current) return
    refocusToggle.current = false
    toggleRef.current?.focus()
  }, [busy])

  const { name, status, locked } = ownPackage
  const published = status === 'PUBLISHED'

  let toggleText = published ? 'Unpublish' : 'Publish'
  if (publish.isPending) toggleText = 'Publishing…'
  else if (unpublish.isPending) toggleText = 'Unpublishing…'

  const onToggle = () => {
    if (busy) return
    if (published) {
      setConfirming('unpublish')
      return
    }
    refocusToggle.current = true
    publish.mutate(undefined, {
      onError: (error) => notify.error(error, `Couldn't publish "${name}". Please try again.`),
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {editLink}
        {/* One button for both, so the focus stays on it when the label changes */}
        <Button
          ref={toggleRef}
          variant={published ? 'outline' : 'primary'}
          leftIcon={published ? <EyeOff /> : <Eye />}
          isLoading={publish.isPending || unpublish.isPending}
          disabled={busy}
          onClick={onToggle}
        >
          {toggleText}
          <span className="sr-only"> {name}</span>
        </Button>
        {!locked && (
          // Icon only (LP, SMW-148). The after: area makes the tap target 44px without
          // changing the 36px look; the 8px gap keeps it off the next button
          <Button
            variant="danger"
            iconOnly
            aria-label={`Delete ${name}`}
            title="Delete"
            isLoading={remove.isPending}
            disabled={busy}
            onClick={() => setConfirming('delete')}
            className="relative after:absolute after:-inset-1 after:content-['']"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        )}
      </div>
      {locked && (
        <p className="text-small text-fg-secondary">
          It has a confirmed booking, so it can&apos;t be deleted.
        </p>
      )}

      <ConfirmModal
        open={confirming === 'unpublish'}
        onClose={() => setConfirming(null)}
        title="Unpublish this package?"
        message={unpublishMessage(ownPackage)}
        confirmLabel="Unpublish"
        icon={EyeOff}
        onConfirm={() => {
          refocusToggle.current = true
          return unpublish.mutateAsync()
        }}
      />
      <ConfirmModal
        open={confirming === 'delete'}
        onClose={() => setConfirming(null)}
        variant="danger"
        title="Delete this package?"
        message={deleteMessage(ownPackage)}
        confirmLabel="Delete"
        onConfirm={() => remove.mutateAsync()}
      />
    </div>
  )
}
