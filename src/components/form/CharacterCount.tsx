import { CircleAlert, TriangleAlert } from 'lucide-react'
import { cn } from '../../utils/cn'

type CharacterCountProps = {
  // Linked from the textarea's aria-describedby
  id: string
  count: number
  min?: number
  max: number
  // Start of the screen-reader warnings, e.g. "Your note"
  subject?: string
}

// Warn from 90% of the limit
const NEAR_RATIO = 0.9

export default function CharacterCount({
  id,
  count,
  min,
  max,
  subject = 'Your message',
}: CharacterCountProps) {
  const over = count > max
  const near = !over && count >= Math.ceil(max * NEAR_RATIO)

  // Only changes when a limit is crossed, so screen readers aren't told every keystroke
  const announcement = over
    ? `${subject} is over the ${max} character limit.`
    : near
      ? `${subject} is close to the ${max} character limit.`
      : ''

  return (
    <>
      <p id={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-small">
        {min !== undefined && (
          <span className="text-fg-secondary">At least {min} characters.</span>
        )}
        <span
          className={cn(
            'ml-auto flex items-center gap-1.5',
            over ? 'text-error' : 'text-fg-secondary',
          )}
        >
          {over && <CircleAlert className="size-4 shrink-0" aria-hidden="true" />}
          {/* Warning colour on the icon only: as small text it's below 4.5:1 on white */}
          {near && <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />}
          <span aria-hidden="true">
            {count} / {max}
            {over && ` · ${count - max} over the limit`}
            {near && ` · ${max - count} left`}
          </span>
          <span className="sr-only">
            {count} of {max} characters used
          </span>
        </span>
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
