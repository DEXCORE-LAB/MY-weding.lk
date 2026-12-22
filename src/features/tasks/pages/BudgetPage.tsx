import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { ArrowLeft, Pencil, PiggyBank } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import BudgetCategories from '../components/BudgetCategories'
import BudgetExpenses from '../components/BudgetExpenses'
import BudgetNumbersError from '../components/BudgetNumbersError'
import BudgetStatCards from '../components/BudgetStatCards'
import BudgetWarnings from '../components/BudgetWarnings'
import TotalBudgetModal from '../components/TotalBudgetModal'
import { useBudgetSummary } from '../hooks/useBudgetSummary'

const CARDS_GRID = 'grid gap-3 sm:grid-cols-2 xl:grid-cols-4'

// /couple/budget (SMW-108). Same cached summary as the task list's cards
export default function BudgetPage() {
  const summary = useBudgetSummary()
  const { data } = summary
  const [editing, setEditing] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const onSaved = (firstTime: boolean) => {
    // Closed right away: nothing behind an open modal can take the focus
    flushSync(() => setEditing(false))
    // The "Set budget" button is gone after the first save
    if (firstTime) titleRef.current?.focus({ preventScroll: true })
  }

  let content
  if (data) {
    content = (
      <div>
        <BudgetWarnings summary={data} />
        {/* A failed refresh keeps the older numbers */}
        {summary.isError && (
          <BudgetNumbersError
            onRetry={summary.refetch}
            isRetrying={summary.isFetching}
            className="mb-4"
          />
        )}
        {data.totalBudget === null ? (
          <EmptyState
            icon={PiggyBank}
            title="Set your budget"
            description="Add your total budget to see what you've spent and what's left."
            action={{ label: 'Set budget', onClick: () => setEditing(true) }}
          />
        ) : (
          <div className="flex flex-col gap-8">
            <section aria-label="Overview" className={CARDS_GRID}>
              <BudgetStatCards summary={data} />
            </section>
            <BudgetCategories summary={data} />
            <BudgetExpenses categories={data.categories} />
          </div>
        )}
      </div>
    )
  } else if (summary.isError) {
    content = (
      <ErrorState
        title="Couldn't load your budget"
        error={summary.error}
        onRetry={summary.refetch}
        isRetrying={summary.isFetching}
      />
    )
  } else {
    content = (
      <div>
        <Loader className="sr-only" />
        <div className={CARDS_GRID}>
          <BudgetStatCards />
        </div>
      </div>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <Link
        to={ROUTES.COUPLE_TASKS}
        className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        Back to tasks
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 ref={titleRef} tabIndex={-1} className="text-h2 text-fg outline-none">
            Wedding budget
          </h1>
          <p className="text-body text-fg-secondary">
            Your total budget, what you've spent and what's left.
          </p>
        </div>
        {data && data.totalBudget !== null && (
          <Button
            leftIcon={<Pencil />}
            onClick={() => setEditing(true)}
            className="shrink-0 self-start sm:self-auto"
          >
            Change budget
          </Button>
        )}
      </header>

      {content}

      {editing && data && (
        <TotalBudgetModal
          totalBudget={data.totalBudget}
          onClose={() => setEditing(false)}
          onSaved={onSaved}
        />
      )}
    </PageContainer>
  )
}
