import { useEffect, useRef, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { useDeleteGuest } from '../hooks/useDeleteGuest'
import type { Guest } from '../types/guest'

type DeleteGuestModalProps = {
  guest: Guest
  onClose: () => void
  // Deleted, here or somewhere else. Closes the modal too
  onGone: () => void
}

// Same as DeleteHouseholdModal: a separate onGone for the focus. Render it only while open
export default function DeleteGuestModal({ guest, onClose, onGone }: DeleteGuestModalProps) {
  const deleteGuest = useDeleteGuest()
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const deleteRef = useRef<HTMLButtonElement>(null)

  // Delete loses focus while it's disabled, so put it back after an error
  useEffect(() => {
    if (error) deleteRef.current?.focus()
  }, [error])

  const onDelete = async () => {
    setIsDeleting(true)
    setError(null)
    try {
      await deleteGuest.mutateAsync(guest.id)
      onGone()
      notify.success(TEXTS.deleted(guest.fullName))
    } catch (err) {
      if (getErrorStatus(err) === 404) {
        onGone()
        notify.error(TEXTS.gone)
        return
      }
      setIsDeleting(false)
      setError(getErrorMessage(err))
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      variant="danger"
      icon={TriangleAlert}
      size="sm"
      title={TEXTS.deleteTitle}
      description={TEXTS.deleteMessage(guest.fullName, guest.householdName)}
      dismissible={!isDeleting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isDeleting} data-autofocus>
            {TEXTS.cancel}
          </Button>
          <Button ref={deleteRef} variant="danger" onClick={onDelete} isLoading={isDeleting}>
            {TEXTS.confirmDelete}
          </Button>
        </>
      }
    >
      {error && <FormAlert>{error}</FormAlert>}
    </Modal>
  )
}
