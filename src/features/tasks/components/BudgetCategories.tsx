import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Plus, Tags } from 'lucide-react'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import { BUDGET_CATEGORY_TEXTS } from '../constants/budgetCategoryTexts'
import type { BudgetSummary, CategorySummary } from '../types/budget'
import BudgetCategoryModal from './BudgetCategoryModal'
import BudgetCategoryRow from './BudgetCategoryRow'
import DeleteBudgetCategoryModal from './DeleteBudgetCategoryModal'
import MoneyText from './MoneyText'
import StatCard from '../../../components/ui/StatCard'

// Every expense is above 0, so this is the backend's CATEGORY_HAS_EXPENSES check
const hasExpenses = (category: CategorySummary) => category.spent > 0

// Only shown once a total is set (LP). Categories come in the couple's list order
export default function BudgetCategories({ summary }: { summary: BudgetSummary }) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  // 'new' = the add form, null = closed
  const [editing, setEditing] = useState<CategorySummary | 'new' | null>(null)
  const [deleting, setDeleting] = useState<CategorySummary | null>(null)
  const { categories, plannedTotal, unallocated, uncategorisedCommitted } = summary
  const hasUncategorised = uncategorisedCommitted > 0

  const onGone = () => {
    // Closed right away: nothing behind an open modal can take the focus
    flushSync(() => {
      setEditing(null)
      setDeleting(null)
    })
    // The row goes away, and its buttons with it
    headingRef.current?.focus({ preventScroll: true })
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="text-h3 text-fg outline-none"
        >
          {BUDGET_CATEGORY_TEXTS.heading}
        </h2>
        <Button leftIcon={<Plus />} onClick={() => setEditing('new')}>
          {BUDGET_CATEGORY_TEXTS.add}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label={BUDGET_CATEGORY_TEXTS.planned}
          value={<MoneyText amount={plannedTotal} />}
          className="border border-line-default"
        />
        {unallocated !== null && (
          <StatCard
            label={BUDGET_CATEGORY_TEXTS.unallocated}
            value={<MoneyText amount={unallocated} />}
            className="border border-line-default"
          />
        )}
      </div>

      {categories.some(hasExpenses) && (
        <p className="text-small text-fg-secondary">{BUDGET_CATEGORY_TEXTS.someHaveExpenses}</p>
      )}

      {/* No button in here: it would vanish after the first save and lose the focus */}
      {categories.length === 0 && (
        <EmptyState
          icon={Tags}
          title={BUDGET_CATEGORY_TEXTS.empty}
          description={BUDGET_CATEGORY_TEXTS.emptyDescription}
          titleAs="h3"
        />
      )}

      {(categories.length > 0 || hasUncategorised) && (
        <ul className="divide-y divide-line-default border-t border-line-default">
          {categories.map((category) => (
            <BudgetCategoryRow
              key={category.id}
              name={category.name}
              amounts={category}
              actions={{
                onEdit: () => setEditing(category),
                onDelete: () => setDeleting(category),
                deleteBlocked: hasExpenses(category) ? BUDGET_CATEGORY_TEXTS.hasExpenses : null,
              }}
            />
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

      {editing && (
        <BudgetCategoryModal
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onGone={onGone}
        />
      )}
      {deleting && (
        <DeleteBudgetCategoryModal
          category={deleting}
          onClose={() => setDeleting(null)}
          onGone={onGone}
        />
      )}
    </section>
  )
}
