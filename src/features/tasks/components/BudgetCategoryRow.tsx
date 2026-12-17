import { Pencil, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { BUDGET_CATEGORY_TEXTS } from '../constants/budgetCategoryTexts'
import type { CategorySummary } from '../types/budget'
import { cn } from '../../../utils/cn'
import MoneyText from './MoneyText'

const AMOUNTS = ['planned', 'spent', 'committed', 'remaining'] as const

type BudgetCategoryRowProps = {
  name: string
  // Small line under the name
  note?: string
  // "Uncategorised" only has committed
  amounts: Pick<CategorySummary, 'committed'> &
    Partial<Pick<CategorySummary, 'planned' | 'spent' | 'remaining'>>
  // Left out = no buttons ("Uncategorised")
  actions?: {
    onEdit: () => void
    onDelete: () => void
    // Why it can't be deleted, null = it can
    deleteBlocked: string | null
  }
}

// Amounts: 2x2 on a phone, one line from sm, next to the name from lg
export default function BudgetCategoryRow({ name, note, amounts, actions }: BudgetCategoryRowProps) {
  const shown = AMOUNTS.filter((key) => amounts[key] !== undefined)

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 lg:flex-nowrap lg:gap-6">
      <div className="min-w-0 flex-1 lg:w-1/4 lg:flex-none">
        <h3 className="text-body font-semibold break-words text-fg">{name}</h3>
        {note && <p className="text-small text-fg-secondary">{note}</p>}
      </div>

      {/* Below lg the amounts go under the name and buttons */}
      <dl className="order-last grid w-full grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:order-none lg:w-auto lg:min-w-0 lg:flex-1">
        {shown.map((key) => (
          <div
            key={key}
            className={cn(
              'min-w-0 lg:text-right',
              // On its own it still lines up with the other rows
              key === 'committed' && 'sm:col-start-3',
            )}
          >
            <dt className="text-small text-fg-secondary">{BUDGET_CATEGORY_TEXTS[key]}</dt>
            <dd className="text-body font-semibold break-words text-fg">
              <MoneyText amount={amounts[key] ?? 0} />
            </dd>
          </div>
        ))}
      </dl>

      {/* Kept even when empty, so the amounts line up in every row from lg */}
      <div className="flex shrink-0 gap-2 lg:w-20">
        {actions && (
          <>
            <Button
              iconOnly
              variant="secondary"
              aria-label={BUDGET_CATEGORY_TEXTS.edit(name)}
              onClick={actions.onEdit}
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              iconOnly
              variant="secondary"
              // Not disabled: stays focusable so the reason is read out
              aria-disabled={actions.deleteBlocked !== null || undefined}
              aria-label={
                actions.deleteBlocked
                  ? `${BUDGET_CATEGORY_TEXTS.delete(name)}. ${actions.deleteBlocked}`
                  : BUDGET_CATEGORY_TEXTS.delete(name)
              }
              className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-subtle"
              onClick={() => {
                if (!actions.deleteBlocked) actions.onDelete()
              }}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
    </li>
  )
}
