import { Pencil, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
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
  // Gets the pencil button, for the focus afterwards
  onEdit: (button: HTMLButtonElement) => void
  onDelete: () => void
}

// The amount goes under the text on a phone
export default function ExpenseRow({ expense, categoryName, onEdit, onDelete }: ExpenseRowProps) {
  const details = [categoryName, dateText(expense.paidOn)].filter(Boolean)

  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-2 rounded-card-sm border border-line-subtle bg-surface p-4 sm:flex-nowrap sm:gap-x-6">
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold break-words text-fg">{expense.title}</h3>
        <p className="text-small break-words text-fg-secondary">{details.join(' · ')}</p>
        {/* Always in full (LP), with the couple's own line breaks */}
        {expense.note && (
          <p className="mt-2 text-body break-words whitespace-pre-line text-fg">{expense.note}</p>
        )}
      </div>

      <p className="order-last w-full text-body font-semibold text-fg sm:order-none sm:w-auto sm:shrink-0">
        {formatMoney(expense.amount)}
      </p>

      <div className="flex shrink-0 gap-2">
        <Button
          iconOnly
          variant="secondary"
          aria-label={EXPENSE_TEXTS.edit(expense.title)}
          onClick={(event) => onEdit(event.currentTarget)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          iconOnly
          variant="secondary"
          aria-label={EXPENSE_TEXTS.delete(expense.title)}
          onClick={onDelete}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  )
}
