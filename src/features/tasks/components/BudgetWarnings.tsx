import { TriangleAlert } from 'lucide-react'
import type { BudgetSummary } from '../types/budget'
import { formatMoney } from '../utils/formatMoney'

// The backend decides when to warn (its flags); we only write the text
function getWarnings({ overBudget, remaining, overAllocated, unallocated }: BudgetSummary) {
  const warnings: string[] = []
  if (overBudget && remaining !== null) {
    warnings.push(
      `You're ${formatMoney(Math.abs(remaining))} over budget. Your spending and commitments add up to more than your total budget.`,
    )
  }
  if (overAllocated && unallocated !== null) {
    warnings.push(
      `You've planned ${formatMoney(Math.abs(unallocated))} more than your total budget.`,
    )
  }
  return warnings
}

// Amber boxes. The role="status" wrapper is always there, so a new warning is read out
// TODO(M3): use FormAlert once it has a warning variant
export default function BudgetWarnings({ summary }: { summary: BudgetSummary }) {
  const warnings = getWarnings(summary)

  return (
    <div role="status">
      {warnings.length > 0 && (
        <div className="mb-4 flex flex-col gap-3">
          {warnings.map((text) => (
            <div
              key={text}
              className="flex items-start gap-3 rounded-card-sm border border-warning bg-warning-bg px-4 py-3 text-body"
            >
              <span className="flex h-lh shrink-0 items-center">
                <TriangleAlert className="size-4.5 text-warning" aria-hidden="true" />
              </span>
              <p className="min-w-0 font-semibold break-words text-fg">{text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
