import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'
import { cn } from '../../utils/cn'

type PaginationProps = {
  page: number // 0-based, like PageResponse
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

// First, last and current ±1; null marks a gap (…)
function pageItems(current: number, totalPages: number) {
  const shown = [...new Set([0, current - 1, current, current + 1, totalPages - 1])]
    .filter((p) => p >= 0 && p < totalPages)
    .sort((a, b) => a - b)

  const items: (number | null)[] = []
  shown.forEach((p, i) => {
    const prev = shown[i - 1]
    // A gap of one page is shown as that page, not "…"
    if (prev !== undefined && p - prev === 2) items.push(prev + 1)
    else if (prev !== undefined && p - prev > 2) items.push(null)
    items.push(p)
  })
  return items
}

// className is for layout only
export default function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null

  const current = Math.min(Math.max(page, 0), totalPages - 1)
  const isFirst = current === 0
  const isLast = current === totalPages - 1

  return (
    <nav aria-label="Pagination" className={cn('flex items-center justify-center gap-2', className)}>
      <Button
        variant="secondary"
        aria-label="Previous page"
        disabled={isFirst}
        onClick={() => onPageChange(current - 1)}
        leftIcon={<ChevronLeft />}
      >
        <span className="hidden sm:inline">Previous</span>
      </Button>

      {/* Small screens: text instead of page numbers */}
      <p className="text-body text-fg sm:hidden">
        Page {current + 1} of {totalPages}
      </p>

      <ul className="hidden items-center gap-1 sm:flex">
        {pageItems(current, totalPages).map((p, i) =>
          p === null ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-body text-fg-secondary">
              …
            </li>
          ) : (
            <li key={p}>
              <Button
                variant={p === current ? 'primary' : 'secondary'}
                aria-label={`Page ${p + 1}`}
                aria-current={p === current ? 'page' : undefined}
                onClick={() => p !== current && onPageChange(p)}
              >
                {p + 1}
              </Button>
            </li>
          ),
        )}
      </ul>

      <Button
        variant="secondary"
        aria-label="Next page"
        disabled={isLast}
        onClick={() => onPageChange(current + 1)}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  )
}
