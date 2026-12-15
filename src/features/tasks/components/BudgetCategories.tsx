import { useId } from 'react'
import { Tags } from 'lucide-react'
import EmptyState from '../../../components/ui/EmptyState'
import { BUDGET_CATEGORY_TEXTS } from '../constants/budgetCategoryTexts'
import type { BudgetSummary } from '../types/budget'
import BudgetCategoryRow from './BudgetCategoryRow'
import MoneyText from './MoneyText'
import StatCard from './StatCard'

// Only shown once a total is set (LP). Categories come in the couple's list order
export default function BudgetCategories({ summary }: { summary: BudgetSummary }) {
  const headingId = useId()
  const { categories, plannedTotal, unallocated, uncategorisedCommitted } = summary
  const hasUncategorised = uncategorisedCommitted > 0

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className="text-h3 text-fg">
        {BUDGET_CATEGORY_TEXTS.heading}
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label={BUDGET_CATEGORY_TEXTS.planned}
          value={<MoneyText amount={plannedTotal} />}
        />
        {unallocated !== null && (
          <StatCard
            label={BUDGET_CATEGORY_TEXTS.unallocated}
            value={<MoneyText amount={unallocated} />}
          />
        )}
      </div>

      {categories.length === 0 && (
        <EmptyState icon={Tags} title={BUDGET_CATEGORY_TEXTS.empty} titleAs="h3" />
      )}

      {(categories.length > 0 || hasUncategorised) && (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <BudgetCategoryRow key={category.id} name={category.name} amounts={category} />
          ))}
          {hasUncategorised && (
            <BudgetCategoryRow
              name={BUDGET_CATEGORY_TEXTS.uncategorised}
              note={BUDGET_CATEGORY_TEXTS.uncategorisedNote}
              amounts={{ committed: uncategorisedCommitted }}
            />
          )}
        </ul>
      )}
    </section>
  )
}
