import { SUPPORT_CATEGORY_LABELS } from '../constants/supportTexts'
import type { SupportCategory } from '../types/support'

type TicketCategoryChipProps = {
  category: SupportCategory
}

// Outlined, so it doesn't look like the filled status badge next to it
export default function TicketCategoryChip({ category }: TicketCategoryChipProps) {
  return (
    <span className="shrink-0 rounded-pill border border-line-default px-2.5 py-0.5 text-small font-medium text-fg">
      {SUPPORT_CATEGORY_LABELS[category]}
    </span>
  )
}
