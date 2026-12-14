import type { UseFormRegisterReturn } from 'react-hook-form'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import { useBudgetCategories } from '../hooks/useBudgetCategories'
import OptionsLoadError from './OptionsLoadError'

type Field = {
  registration: UseFormRegisterReturn
  error?: string
}

type TaskCommonFieldsProps = {
  dueDate: Field
  estimatedCost: Field
  budgetCategoryId: Field
}

// Due date, budget and budget category: the same in the add and edit forms
export default function TaskCommonFields({
  dueDate,
  estimatedCost,
  budgetCategoryId,
}: TaskCommonFieldsProps) {
  const budgetCategories = useBudgetCategories()
  const options = (budgetCategories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Due date (optional)" error={dueDate.error}>
          <Input type="date" {...dueDate.registration} />
        </FormField>
        <FormField
          label="Budget (optional)"
          hint="Your estimate in LKR"
          error={estimatedCost.error}
        >
          <Input
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 25,000"
            {...estimatedCost.registration}
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-2">
        <FormField
          label="Budget category (optional)"
          hint="Counts this task's price in one of your budget categories."
          error={budgetCategoryId.error}
        >
          {/* Mounted only with its options, so the form's value shows as selected */}
          {budgetCategories.data ? (
            <Select placeholder="None" options={options} {...budgetCategoryId.registration} />
          ) : (
            <Select
              placeholder={budgetCategories.isError ? 'Budget categories unavailable' : 'Loading…'}
              options={[]}
              disabled
            />
          )}
        </FormField>
        {budgetCategories.isError && (
          <OptionsLoadError
            message="Couldn't load your budget categories."
            onRetry={() => budgetCategories.refetch()}
            isRetrying={budgetCategories.isFetching}
          />
        )}
      </div>
    </>
  )
}
