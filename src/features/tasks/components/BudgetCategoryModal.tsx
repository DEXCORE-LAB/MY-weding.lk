import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Tags } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { BUDGET_CATEGORY_TEXTS as TEXTS } from '../constants/budgetCategoryTexts'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { useSaveBudgetCategory } from '../hooks/useSaveBudgetCategory'
import {
  budgetCategorySchema,
  type BudgetCategoryFormInput,
  type BudgetCategoryFormValues,
} from '../schemas/budgetCategorySchema'
import type { CategorySummary } from '../types/budget'
import { toMoneyInput } from '../utils/moneyInput'
import MoneyField from './MoneyField'

type BudgetCategoryModalProps = {
  // null = add a new one
  category: CategorySummary | null
  onClose: () => void
  // The category was deleted somewhere else. Closes the modal too
  onGone: () => void
}

// Render it only while open, so every opening starts fresh
export default function BudgetCategoryModal({
  category,
  onClose,
  onGone,
}: BudgetCategoryModalProps) {
  const formId = useId()
  const saveCategory = useSaveBudgetCategory()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BudgetCategoryFormInput, unknown, BudgetCategoryFormValues>({
    resolver: zodResolver(budgetCategorySchema),
    defaultValues: {
      name: category?.name ?? '',
      plannedAmount: toMoneyInput(category?.planned ?? null),
    },
  })
  const plannedText = useWatch({ control, name: 'plannedAmount' })

  // Save loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('name')
  }, [formError, setFocus])

  const onSubmit = async (values: BudgetCategoryFormValues) => {
    setFormError(null)
    try {
      const saved = await saveCategory.mutateAsync({ id: category?.id ?? null, values })
      onClose()
      notify.success(category ? TEXTS.saved(saved.name) : TEXTS.added(saved.name))
    } catch (error) {
      if (getErrorCode(error) === TASK_ERROR_CODES.BUDGET_CATEGORY_NAME_TAKEN) {
        setError('name', { type: 'server', message: TEXTS.nameTaken }, { shouldFocus: true })
      } else if (category && getErrorStatus(error) === 404) {
        onGone()
        notify.error(TEXTS.gone)
      } else if (!applyFieldErrors(error, setError, ['name', 'plannedAmount'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={Tags}
      title={category ? TEXTS.editTitle : TEXTS.addTitle}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {TEXTS.cancel}
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            {category ? TEXTS.save : TEXTS.add}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5 pb-2"
      >
        {formError && <FormAlert>{formError}</FormAlert>}

        <FormField label={TEXTS.nameLabel} error={errors.name?.message}>
          <Input data-autofocus autoComplete="off" {...register('name')} />
        </FormField>

        <MoneyField
          label={TEXTS.plannedLabel}
          hint={TEXTS.plannedHint}
          placeholder={TEXTS.plannedPlaceholder}
          value={plannedText}
          error={errors.plannedAmount?.message}
          registration={register('plannedAmount')}
        />
      </form>
    </Modal>
  )
}
