import { useEffect, useRef, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { BUDGET_CATEGORY_TEXTS as TEXTS } from '../constants/budgetCategoryTexts'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { useDeleteBudgetCategory } from '../hooks/useDeleteBudgetCategory'
import type { CategorySummary } from '../types/budget'

type DeleteBudgetCategoryModalProps = {
  category: CategorySummary
  onClose: () => void
  // Deleted, here or somewhere else. Closes the modal too
  onGone: () => void
}

// Looks like ConfirmModal, but with our own error text and a separate onGone for the focus.
// Render it only while open
export default function DeleteBudgetCategoryModal({
  category,
  onClose,
  onGone,
}: DeleteBudgetCategoryModalProps) {
  const deleteCategory = useDeleteBudgetCategory()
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
      await deleteCategory.mutateAsync(category.id)
      onGone()
      notify.success(TEXTS.deleted(category.name))
    } catch (err) {
      if (getErrorStatus(err) === 404) {
        onGone()
        notify.error(TEXTS.gone)
        return
      }
      setIsDeleting(false)
      setError(
        getErrorCode(err) === TASK_ERROR_CODES.CATEGORY_HAS_EXPENSES
          ? TEXTS.hasExpenses
          : getErrorMessage(err),
      )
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
      description={TEXTS.deleteMessage(category.name)}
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
