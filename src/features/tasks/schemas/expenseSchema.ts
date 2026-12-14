import { z } from 'zod'
import { optionalDate, optionalText, positiveMoney, requiredId, requiredText } from './formFields'

// Same limits as the backend ExpenseRequest
export const EXPENSE_TITLE_MAX = 120
export const EXPENSE_NOTE_MAX = 500

// Every field is always sent: PUT clears a paidOn or note left out
export const expenseSchema = z.object({
  budgetCategoryId: requiredId('Choose a budget category'),
  title: requiredText(EXPENSE_TITLE_MAX, 'Enter what the expense was for'),
  amount: positiveMoney('Enter the amount'),
  // Future dates are allowed (LP)
  paidOn: optionalDate,
  note: optionalText(EXPENSE_NOTE_MAX),
})

export type ExpenseFormInput = z.input<typeof expenseSchema>
export type ExpenseFormValues = z.output<typeof expenseSchema>
