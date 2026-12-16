import { EXPENSE_TEXTS } from '../constants/expenseTexts'
import type { Expense } from '../types/budget'
import { formatDate } from '../utils/formatDate'
import { formatMoney } from '../utils/formatMoney'

// After today on the couple's own calendar. yyyy-mm-dd compares fine as text
function isFuture(date: string) {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return date > `${now.getFullYear()}-${month}-${day}`
}

function dateText(paidOn: string | null) {
  if (paidOn === null) return EXPENSE_TEXTS.noDate
  const date = formatDate(paidOn)
  return isFuture(paidOn) ? EXPENSE_TEXTS.toBePaid(date) : EXPENSE_TEXTS.paid(date)
}

type ExpenseRowProps = {
  expense: Expense
  // undefined = not in the summary, then it's left out
  categoryName?: string
}

// The amount goes under the text on a phone
export default function ExpenseRow({ expense, categoryName }: ExpenseRowProps) {
  const details = [categoryName, dateText(expense.paidOn)].filter(Boolean)

  return (
    <li className="flex flex-col gap-2 rounded-card-sm border border-line-subtle bg-surface p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 sm:flex-1">
        <h3 className="text-body font-semibold break-words text-fg">{expense.title}</h3>
        <p className="text-small break-words text-fg-secondary">{details.join(' · ')}</p>
        {/* Always in full (LP), with the couple's own line breaks */}
        {expense.note && (
          <p className="mt-2 text-body break-words whitespace-pre-line text-fg">{expense.note}</p>
        )}
      </div>

      <p className="shrink-0 text-body font-semibold text-fg">{formatMoney(expense.amount)}</p>
    </li>
  )
}
