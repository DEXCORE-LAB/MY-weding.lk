import type { WeddingStyle } from '../types/gallery'
import { weddingStyleLabels } from '../utils/weddingStyleLabels'

type StyleChipProps = {
  style: WeddingStyle
}

export default function StyleChip({ style }: StyleChipProps) {
  return (
    <span className="shrink-0 rounded-pill bg-subtle px-3 py-1 text-small font-medium text-fg">
      {weddingStyleLabels[style]}
    </span>
  )
}
