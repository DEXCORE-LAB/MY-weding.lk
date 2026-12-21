import { TriangleAlert } from 'lucide-react'
import type { BudgetSummary } from '../types/budget'
import { formatMoney } from '../utils/formatMoney'
import MoneyText from './MoneyText'
import StatCard from '../../../components/ui/StatCard'

type BudgetStatCardsProps = {
  // undefined = still loading
  summary?: BudgetSummary
}

// The four money cards on the task list and budget pages. The parent sets the grid
export default function BudgetStatCards({ summary }: BudgetStatCardsProps) {
  const money = (amount: number | null | undefined) =>
    amount === null || amount === undefined ? undefined : formatMoney(amount)
  const remaining = summary?.remaining ?? undefined

  return (
    <>
      <StatCard label="Total budget" value={money(summary?.totalBudget)} />
      <StatCard label="Spent" value={money(summary?.spent)} />
      <StatCard label="Commitments" value={money(summary?.commitments)} />
      <StatCard
        label="Remaining"
        // The only one that can go below 0
        value={remaining === undefined ? undefined : <MoneyText amount={remaining} />}
        note={
          summary?.overBudget && (
            <span className="flex items-center gap-1.5">
              <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
              Over budget
            </span>
          )
        }
      />
    </>
  )
}
