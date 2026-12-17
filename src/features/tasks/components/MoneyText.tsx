import { BUDGET_CATEGORY_TEXTS } from '../constants/budgetCategoryTexts'
import { formatMoney } from '../utils/formatMoney'

// For amounts that can go below 0: screen readers often skip the minus sign, so say it
export default function MoneyText({ amount }: { amount: number }) {
  if (amount >= 0) return formatMoney(amount)
  return (
    <>
      <span aria-hidden="true">{formatMoney(amount)}</span>
      <span className="sr-only">
        {BUDGET_CATEGORY_TEXTS.minus} {formatMoney(Math.abs(amount))}
      </span>
    </>
  )
}
