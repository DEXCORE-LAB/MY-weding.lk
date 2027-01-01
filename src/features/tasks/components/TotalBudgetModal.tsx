import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Wallet } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { BUDGET_PRESETS } from '../constants/budgetPresets'
import { useSetBudget } from '../hooks/useSetBudget'
import {
  totalBudgetSchema,
  type TotalBudgetFormInput,
  type TotalBudgetFormValues,
} from '../schemas/budgetSchema'
import { formatAmount } from '../utils/formatMoney'
import { toMoneyInput } from '../utils/moneyInput'
import MoneyField from './MoneyField'

type TotalBudgetModalProps = {
  // null = not set yet
  totalBudget: number | null
  onClose: () => void
  // Closes the modal too; firstTime = there was no total before
  onSaved: (firstTime: boolean) => void
}

// Render it only while open, so every opening starts fresh
export default function TotalBudgetModal({ totalBudget, onClose, onSaved }: TotalBudgetModalProps) {
  const formId = useId()
  const presetsId = useId()
  const setBudget = useSetBudget()
  const [formError, setFormError] = useState<string | null>(null)
  // Kept from the start: the new total arrives just before the modal closes
  const [firstTime] = useState(totalBudget === null)

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TotalBudgetFormInput, unknown, TotalBudgetFormValues>({
    resolver: zodResolver(totalBudgetSchema),
    defaultValues: { totalBudget: toMoneyInput(totalBudget) },
  })
  const totalText = useWatch({ control, name: 'totalBudget' })

  // Compared as a number, so "2500000.00" matches 2.5M too
  const typed = totalBudgetSchema.safeParse({ totalBudget: totalText })
  const amount = typed.success ? typed.data.totalBudget : null

  // Save loses focus while it's disabled, so go back to the field
  useEffect(() => {
    if (formError) setFocus('totalBudget')
  }, [formError, setFocus])

  const onSubmit = async (values: TotalBudgetFormValues) => {
    setFormError(null)
    try {
      await setBudget.mutateAsync(values)
      onSaved(firstTime)
      notify.success('Budget saved')
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['totalBudget'])) setFormError(getErrorMessage(error))
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={Wallet}
      title={firstTime ? 'Set your wedding budget' : 'Change your wedding budget'}
      description="We use it to show what's left and warn you if you go over budget."
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            Save budget
          </Button>
        </>
      }
      footerStart={
        firstTime && (
          <p className="text-small text-fg-secondary">You can change your budget anytime.</p>
        )
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5 pb-2"
      >
        {formError && <FormAlert>{formError}</FormAlert>}

        <MoneyField
          data-autofocus
          large
          label="Total budget"
          hint="In LKR"
          placeholder="e.g. 2500000"
          value={totalText}
          error={errors.totalBudget?.message}
          registration={register('totalBudget')}
        />

        <div role="group" aria-labelledby={presetsId} className="flex flex-col gap-1.5">
          <p id={presetsId} className="text-body font-semibold text-fg">
            Quick amounts
          </p>
          <div className="flex flex-wrap gap-2">
            {BUDGET_PRESETS.map((preset) => {
              const pressed = preset.amount === amount
              return (
                <Button
                  key={preset.label}
                  variant={pressed ? 'primary' : 'outline'}
                  aria-pressed={pressed}
                  // So "1.5M" isn't what's read out (LP)
                  aria-label={`LKR ${formatAmount(preset.amount)}`}
                  onClick={() => {
                    setValue('totalBudget', toMoneyInput(preset.amount))
                    clearErrors('totalBudget')
                  }}
                >
                  LKR {preset.label}
                </Button>
              )
            })}
          </div>
        </div>
      </form>
    </Modal>
  )
}
