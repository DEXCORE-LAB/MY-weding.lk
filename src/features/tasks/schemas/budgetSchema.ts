import { z } from 'zod'
import { requiredMoney } from './formFields'

// Required and 0 or more: once set, the total can't be cleared
export const totalBudgetSchema = z.object({
  totalBudget: requiredMoney('Enter your total budget'),
})

export type TotalBudgetFormInput = z.input<typeof totalBudgetSchema>
export type TotalBudgetFormValues = z.output<typeof totalBudgetSchema>
