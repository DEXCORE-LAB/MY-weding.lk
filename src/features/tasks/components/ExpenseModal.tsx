import { useEffect, useId, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Receipt } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { EXPENSE_TEXTS as TEXTS } from '../constants/expenseTexts'
import {
  ExpenseCategoryGoneError,
  ExpenseGoneError,
  useSaveExpense,
} from '../hooks/useSaveExpense'
import {
  expenseSchema,
  type ExpenseFormInput,
  type ExpenseFormValues,
} from '../schemas/expenseSchema'
import type { CategorySummary, Expense } from '../types/budget'
import { formatAmount } from '../utils/formatMoney'

// In form order, for the focus
const FIELDS = ['title', 'budgetCategoryId', 'amount', 'paidOn', 'note'] as const

const schemaResolver = zodResolver(expenseSchema)

// A half-typed date reads as '', so it would be saved as no date. Only the input knows
const resolver: Resolver<ExpenseFormInput, unknown, ExpenseFormValues> = (
  values,
  context,
  options,
) => {
  const input = options.fields.paidOn?.ref
  const isHalfTyped = input instanceof HTMLInputElement && input.validity.badInput
  return schemaResolver(isHalfTyped ? { ...values, paidOn: 'half-typed' } : values, context, options)
}

type ExpenseModalProps = {
  // null = add a new one
  expense: Expense | null
  categories: CategorySummary[]
  // The expense's own, or the list's filter when adding; null = nothing chosen yet
  initialCategoryId: number | null
  onClose: () => void
  // Edit only: the expense was deleted somewhere else. Closes the modal too
  onGone?: () => void
}

// Render it only while open, so every opening starts fresh
export default function ExpenseModal({
  expense,
  categories,
  initialCategoryId,
  onClose,
  onGone,
}: ExpenseModalProps) {
  const formId = useId()
  const saveExpense = useSaveExpense()
  const [formError, setFormError] = useState<string | null>(null)
  // Not in the list (page out of date): start empty, so we never send a category nobody sees
  const isListed = categories.some((c) => c.id === initialCategoryId)

  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    setFocus,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormInput, unknown, ExpenseFormValues>({
    resolver,
    defaultValues: {
      title: expense?.title ?? '',
      budgetCategoryId: isListed ? String(initialCategoryId) : '',
      amount: expense ? formatAmount(expense.amount) : '',
      paidOn: expense?.paidOn ?? '',
      note: expense?.note ?? '',
    },
  })

  // Save loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('title')
  }, [formError, setFocus])

  const onSubmit = async (values: ExpenseFormValues) => {
    setFormError(null)
    try {
      const saved = await saveExpense.mutateAsync({ id: expense?.id ?? null, values })
      onClose()
      notify.success(expense ? TEXTS.saved(saved.title) : TEXTS.added(saved.title))
    } catch (error) {
      if (error instanceof ExpenseGoneError) {
        onGone?.()
        notify.error(TEXTS.gone)
      } else if (error instanceof ExpenseCategoryGoneError) {
        setValue('budgetCategoryId', '')
        setError(
          'budgetCategoryId',
          { type: 'server', message: TEXTS.categoryGone },
          { shouldFocus: true },
        )
      } else if (applyFieldErrors(error, setError, FIELDS)) {
        // The server's order can differ from the form's
        const firstWrong = FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={Receipt}
      title={expense ? TEXTS.editTitle : TEXTS.addTitle}
      description={TEXTS.formIntro}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {TEXTS.cancel}
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            {expense ? TEXTS.save : TEXTS.add}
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

        <FormField label={TEXTS.titleLabel} error={errors.title?.message}>
          <Input
            data-autofocus
            autoComplete="off"
            placeholder={TEXTS.titlePlaceholder}
            {...register('title')}
          />
        </FormField>

        <FormField label={TEXTS.categoryLabel} error={errors.budgetCategoryId?.message}>
          <Select
            placeholder={TEXTS.categoryPlaceholder}
            options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
            {...register('budgetCategoryId')}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={TEXTS.amountLabel} hint={TEXTS.amountHint} error={errors.amount?.message}>
            <Input
              inputMode="decimal"
              autoComplete="off"
              placeholder={TEXTS.amountPlaceholder}
              {...register('amount')}
            />
          </FormField>
          <FormField label={TEXTS.dateLabel} hint={TEXTS.dateHint} error={errors.paidOn?.message}>
            <Input
              type="date"
              {...register('paidOn', {
                // Clearing a half-typed date sends no change event
                onBlur: () => {
                  if (errors.paidOn) void trigger('paidOn')
                },
              })}
            />
          </FormField>
        </div>

        <FormField label={TEXTS.noteLabel} error={errors.note?.message}>
          <Textarea rows={3} {...register('note')} />
        </FormField>
      </form>
    </Modal>
  )
}
