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
}

// Amounts: 2x2 on a phone, one line from sm, next to the name from lg
export default function BudgetCategoryRow({ name, note, amounts }: BudgetCategoryRowProps) {
  const shown = AMOUNTS.filter((key) => amounts[key] !== undefined)

  return (
    <li className="grid gap-3 rounded-card-sm border border-line-subtle bg-surface p-4 lg:grid-cols-12 lg:items-center lg:gap-6">
      <div className="min-w-0 lg:col-span-4">
        <h3 className="text-body font-semibold break-words text-fg">{name}</h3>
        {note && <p className="text-small text-fg-secondary">{note}</p>}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:col-span-8">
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
    </li>
  )
}
