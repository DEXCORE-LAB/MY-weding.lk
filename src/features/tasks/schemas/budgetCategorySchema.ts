import { z } from 'zod'
import { requiredMoney, requiredText } from './formFields'

// Same limit as the backend; names are unique per couple (409 BUDGET_CATEGORY_NAME_TAKEN)
export const BUDGET_CATEGORY_NAME_MAX = 60

// Used for add and edit; the edit PUT needs plannedAmount, so the form always sends it
export const budgetCategorySchema = z.object({
  name: requiredText(BUDGET_CATEGORY_NAME_MAX, 'Enter a category name'),
  plannedAmount: requiredMoney('Enter a planned amount (0 is fine)'),
})

export type BudgetCategoryFormInput = z.input<typeof budgetCategorySchema>
export type BudgetCategoryFormValues = z.output<typeof budgetCategorySchema>
