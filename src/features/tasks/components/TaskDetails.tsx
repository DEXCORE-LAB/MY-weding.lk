import type { ReactNode } from 'react'
import Skeleton from '../../../components/ui/Skeleton'
import { useBudgetCategories } from '../hooks/useBudgetCategories'
import { useVendorCategoryNames } from '../hooks/useVendorCategoryNames'
import type { Task } from '../types/task'
import { formatDate } from '../utils/formatDate'
import { formatMoney } from '../utils/formatMoney'
import { getVendorText } from '../utils/getVendorText'
import OptionsLoadError from './OptionsLoadError'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-small text-fg-secondary">{label}</dt>
      <dd className="text-body font-medium break-words text-fg">{children}</dd>
    </div>
  )
}

function NotSet() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">Not set</span>
    </>
  )
}

type CategoryNameProps = {
  name?: string
  isLoading: boolean
  // Shown when there's no name for the id
  missingText?: string
}

// The task only has the id; the name comes from its own request
function CategoryName({ name, isLoading, missingText = 'Not available' }: CategoryNameProps) {
  if (name) return name
  if (!isLoading) return missingText
  return (
    <>
      <Skeleton className="h-5 w-32 rounded-pill" />
      <span className="sr-only">Loading</span>
    </>
  )
}

type TaskDetailsProps = {
  task: Task
}

// No package or booking fields here until Sprint 3 (LP)
export default function TaskDetails({ task }: TaskDetailsProps) {
  const { names, categories } = useVendorCategoryNames()
  const budgetCategories = useBudgetCategories()
  const vendor = getVendorText(task)

  // Names are extra: the other fields still show without them
  const vendorNamesFailed = task.vendorCategoryId !== null && !categories.data && categories.isError
  const budgetNamesFailed =
    task.budgetCategoryId !== null && !budgetCategories.data && budgetCategories.isError

  return (
    <div className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
      <dl className="grid gap-6 sm:grid-cols-2">
        <Field label="Vendor category">
          {task.vendorCategoryId === null ? (
            <NotSet />
          ) : (
            <CategoryName
              name={names.get(task.vendorCategoryId)}
              isLoading={categories.isPending}
              // The API lists active categories only, and a task's category can't be deleted,
              // so missing from a loaded list means switched off
              missingText={categories.data ? 'No longer offered' : undefined}
            />
          )}
        </Field>
        {vendor && <Field label="Vendor">{vendor}</Field>}
        {task.externalVendorContact && (
          <Field label="Vendor contact">{task.externalVendorContact}</Field>
        )}
        {task.externalPrice !== null && (
          <Field label="Outside vendor price">{formatMoney(task.externalPrice)}</Field>
        )}
        <Field label="Due date">{task.dueDate ? formatDate(task.dueDate) : <NotSet />}</Field>
        <Field label="Your estimate">
          {task.estimatedCost === null ? <NotSet /> : formatMoney(task.estimatedCost)}
        </Field>
        <Field label="Budget category">
          {task.budgetCategoryId === null ? (
            'Uncategorised'
          ) : (
            <CategoryName
              name={budgetCategories.data?.find((c) => c.id === task.budgetCategoryId)?.name}
              isLoading={budgetCategories.isPending}
            />
          )}
        </Field>
      </dl>

      {vendorNamesFailed && (
        <OptionsLoadError
          message="Couldn't load the vendor category name."
          onRetry={() => categories.refetch()}
          isRetrying={categories.isFetching}
        />
      )}
      {budgetNamesFailed && (
        <OptionsLoadError
          message="Couldn't load the budget category name."
          onRetry={() => budgetCategories.refetch()}
          isRetrying={budgetCategories.isFetching}
        />
      )}
    </div>
  )
}
