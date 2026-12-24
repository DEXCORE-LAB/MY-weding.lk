import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ListFilter, Plus, Receipt } from 'lucide-react'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { BUDGET_CATEGORY_TEXTS } from '../constants/budgetCategoryTexts'
import { EXPENSE_TEXTS } from '../constants/expenseTexts'
import { useExpenseFilters } from '../hooks/useExpenseFilters'
import { useExpenses } from '../hooks/useExpenses'
import { planningKeys } from '../hooks/planningKeys'
import type { CategorySummary, Expense } from '../types/budget'
import DeleteExpenseModal from './DeleteExpenseModal'
import ExpenseListSkeleton from './ExpenseListSkeleton'
import ExpenseModal from './ExpenseModal'
import ExpenseRow from './ExpenseRow'
import ListUpdateError from '../../../components/ui/ListUpdateError'

const ALL = 'all'

// Only shown once a total is set (LP), like the categories
export default function BudgetExpenses({ categories }: { categories: CategorySummary[] }) {
  const headingId = useId()
  const noCategoriesId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const queryClient = useQueryClient()
  const { categoryId, page, setCategory, setPage } = useExpenseFilters(categories.map((c) => c.id))
  const expenses = useExpenses({ categoryId, page })
  const { data, isPlaceholderData } = expenses
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const pencilRef = useRef<HTMLButtonElement>(null)
  const [deleting, setDeleting] = useState<Expense | null>(null)

  const hasCategories = categories.length > 0

  // The chosen category was deleted somewhere else: back to all of them
  const categoryGone = categoryId !== null && getErrorStatus(expenses.error) === 404
  useEffect(() => {
    if (!categoryGone) return
    notify.error(BUDGET_CATEGORY_TEXTS.gone)
    setCategory(null, { replace: true })
    void queryClient.invalidateQueries({ queryKey: planningKeys.summary() })
    void queryClient.invalidateQueries({ queryKey: planningKeys.categories() })
  }, [categoryGone, setCategory, queryClient])

  // A page past the end (old link, fewer expenses now): go to the last page instead
  const isPastEnd = data !== undefined && data.totalPages > 0 && page >= data.totalPages
  useEffect(() => {
    if (isPastEnd && !isPlaceholderData) setPage(data.totalPages - 1, { replace: true })
  }, [isPastEnd, isPlaceholderData, data, setPage])

  const changePage = (next: number) => {
    setPage(next)
    // Brings keyboard and screen reader users to the new rows too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  const showAll = () => {
    setCategory(null)
    // The button is about to disappear
    headingRef.current?.focus({ preventScroll: true })
  }

  const onGone = () => {
    // Closed right away: nothing behind an open modal can take the focus
    flushSync(() => {
      setEditing(null)
      setDeleting(null)
    })
    // The row goes away, and its buttons with it
    headingRef.current?.focus({ preventScroll: true })
  }

  const closeEdit = () => {
    // Also shows the new rows, so we know if this one is still here
    flushSync(() => setEditing(null))
    const pencil = pencilRef.current
    // Even if the modal did it already: a row that moves in the list loses the focus
    if (pencil?.isConnected) pencil.focus()
    else headingRef.current?.focus({ preventScroll: true })
  }

  // The old list was empty: show the skeleton, not a flash of "No expenses"
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0
  const isLoading = expenses.isPending || categoryGone || isPastEnd || isLoadingFromEmpty

  // The last refresh failed, so what's on screen can be old. An empty list too (LP)
  const isOutOfDate = expenses.isError && data !== undefined && !isLoading

  let list
  if (isLoading) {
    list = <ExpenseListSkeleton />
  } else if (!data) {
    list = (
      <ErrorState
        title={EXPENSE_TEXTS.loadError}
        titleAs="h3"
        error={expenses.error}
        onRetry={expenses.refetch}
        isRetrying={expenses.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    list =
      categoryId === null ? (
        <EmptyState
          icon={Receipt}
          title={EXPENSE_TEXTS.empty}
          description={EXPENSE_TEXTS.emptyDescription}
          titleAs="h3"
        />
      ) : (
        <EmptyState
          icon={ListFilter}
          title={EXPENSE_TEXTS.emptyCategory}
          titleAs="h3"
          action={{ label: EXPENSE_TEXTS.showAll, onClick: showAll }}
        />
      )
  } else {
    list = (
      <>
        <ul
          className="divide-y divide-line-default border-t border-line-default"
          aria-busy={isPlaceholderData}
        >
          {data.content.map((expense) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              categoryName={categories.find((c) => c.id === expense.budgetCategoryId)?.name}
              onEdit={(button) => {
                pencilRef.current = button
                setEditing(expense)
              }}
              onDelete={() => setDeleting(expense)}
            />
          ))}
        </ul>
        <Pagination page={data.page} totalPages={data.totalPages} onPageChange={changePage} />
      </>
    )
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h2
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-6 text-h3 text-fg outline-none"
          >
            {EXPENSE_TEXTS.heading}
          </h2>
          <Button
            leftIcon={<Plus />}
            aria-disabled={!hasCategories || undefined}
            aria-describedby={hasCategories ? undefined : noCategoriesId}
            className="shrink-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-primary"
            onClick={() => {
              if (hasCategories) setAdding(true)
            }}
          >
            {EXPENSE_TEXTS.add}
          </Button>
        </div>
        <p className="text-body text-fg-secondary">{EXPENSE_TEXTS.intro}</p>
        {!hasCategories && (
          <p id={noCategoriesId} className="text-small text-fg-secondary">
            {EXPENSE_TEXTS.noCategories}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <FormField label={EXPENSE_TEXTS.filterLabel} className="sm:w-72">
          <Select
            value={categoryId ?? ALL}
            onChange={(event) => {
              const { value } = event.target
              setCategory(value === ALL ? null : Number(value))
            }}
            options={[
              { value: ALL, label: EXPENSE_TEXTS.allCategories },
              ...categories.map((c) => ({ value: String(c.id), label: c.name })),
            ]}
          />
        </FormField>

        <div className="flex min-h-5 items-center gap-3">
          {isPlaceholderData && !isLoading && (
            <Loader size="sm" label={EXPENSE_TEXTS.updating} showLabel />
          )}
          {/* Always there, so a new count is read out */}
          <p aria-live="polite" className="text-body text-fg-secondary">
            {data && !isLoading && EXPENSE_TEXTS.count(data.totalElements)}
          </p>
        </div>
      </div>

      {isOutOfDate && (
        <div className="rounded-card-sm border border-line-default">
          <ListUpdateError
            message={EXPENSE_TEXTS.updateError}
            failures={expenses.errorUpdateCount}
            isRetrying={expenses.isFetching}
            onRetry={expenses.refetch}
            nextFocusRef={headingRef}
          />
        </div>
      )}

      {list}

      {adding && (
        <ExpenseModal
          expense={null}
          categories={categories}
          initialCategoryId={categoryId}
          onClose={() => setAdding(false)}
        />
      )}
      {editing && (
        <ExpenseModal
          expense={editing}
          categories={categories}
          initialCategoryId={editing.budgetCategoryId}
          onClose={closeEdit}
          onGone={onGone}
        />
      )}
      {deleting && (
        <DeleteExpenseModal
          expense={deleting}
          onClose={() => setDeleting(null)}
          onGone={onGone}
        />
      )}
    </section>
  )
}
