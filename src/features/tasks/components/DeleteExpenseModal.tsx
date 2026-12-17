import { useEffect, useRef, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { EXPENSE_TEXTS as TEXTS } from '../constants/expenseTexts'
import { useDeleteExpense } from '../hooks/useDeleteExpense'
import type { Expense } from '../types/budget'
import { formatMoney } from '../utils/formatMoney'

type DeleteExpenseModalProps = {
  expense: Expense
  onClose: () => void
  // Deleted, here or somewhere else. Closes the modal too
  onGone: () => void
}

// Same as DeleteBudgetCategoryModal: a separate onGone for the focus. Render it only while open
export default function DeleteExpenseModal({ expense, onClose, onGone }: DeleteExpenseModalProps) {
  const deleteExpense = useDeleteExpense()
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
      await deleteExpense.mutateAsync(expense.id)
      onGone()
      notify.success(TEXTS.deleted(expense.title))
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
      description={TEXTS.deleteMessage(expense.title, formatMoney(expense.amount))}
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
