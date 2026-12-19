import { useEffect, useRef, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { HOUSEHOLD_TEXTS as TEXTS } from '../constants/householdTexts'
import { useDeleteHousehold } from '../hooks/useDeleteHousehold'
import type { Household } from '../types/guest'

type DeleteHouseholdModalProps = {
  household: Household
  onClose: () => void
  // Deleted, here or somewhere else. Closes the modal too
  onGone: () => void
}

// Like tasks' DeleteExpenseModal: a separate onGone for the focus. Render it only while open
export default function DeleteHouseholdModal({
  household,
  onClose,
  onGone,
}: DeleteHouseholdModalProps) {
  const deleteHousehold = useDeleteHousehold()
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
      await deleteHousehold.mutateAsync(household.id)
      onGone()
      notify.success(TEXTS.deleted(household.name))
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
      description={TEXTS.deleteMessage(household.name, household.guestCount)}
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
