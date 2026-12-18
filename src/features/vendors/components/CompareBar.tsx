import { X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { COMPARE_LIMIT } from '../constants/packageLimits'
import { useCompareList } from '../hooks/useCompareList'

// Put it last in the page content. Sticky, not fixed: it stays at the bottom of the
// screen while scrolling, but takes its own space, so it never covers the last cards
// or the footer
export default function CompareBar() {
  const compareList = useCompareList()
  const count = compareList.ids.length
  if (count === 0) return null

  return (
    <div
      role="region"
      aria-label="Compare list"
      className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-card-sm border border-line-default bg-surface p-3 shadow-popup"
    >
      <p className="text-body font-medium text-fg" aria-live="polite">
        {count} of {COMPARE_LIMIT} packages to compare
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {count >= 2 ? (
          <ButtonLink to={ROUTES.vendorsCompare(compareList.ids)}>Compare</ButtonLink>
        ) : (
          <span className="text-small text-fg-secondary">Add one more to compare</span>
        )}
        <Button variant="secondary" leftIcon={<X />} onClick={compareList.clear}>
          Clear
        </Button>
      </div>
    </div>
  )
}
