import type { ReactNode } from 'react'
import type { BudgetSummary } from '../types/budget'
import { formatMoney } from '../utils/formatMoney'
import MoneyText from './MoneyText'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
      <dt className="text-body text-fg-secondary">{label}</dt>
      <dd className="text-body font-semibold text-fg">{children}</dd>
    </div>
  )
}

export default function OverviewBudget({ summary }: { summary: BudgetSummary }) {
  const { totalBudget, spent, commitments, remaining } = summary

  // No total = no numbers (LP)
  if (totalBudget === null || remaining === null) {
    return (
      <p className="text-body text-fg-secondary">
        Set your budget to see what you&apos;ve spent and what&apos;s left.
      </p>
    )
  }

  return (
    <dl className="flex flex-col gap-3">
      <Row label="Total budget">{formatMoney(totalBudget)}</Row>
      <Row label="Spent">{formatMoney(spent)}</Row>
      <Row label="Commitments">{formatMoney(commitments)}</Row>
      <Row label="Remaining">
        <MoneyText amount={remaining} />
      </Row>
    </dl>
  )
}
