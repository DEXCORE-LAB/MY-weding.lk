import { useLayoutEffect, useRef } from 'react'
import { LifeBuoy } from 'lucide-react'
import { cn } from '../../../utils/cn'
import type { SupportMessage } from '../types/support'
import { formatDateTime } from '../utils/formatDateTime'

type TicketMessagesProps = {
  messages: SupportMessage[]
  // Set on the admin page: who wrote the ticket. Without it the reader is that user ("You")
  userName?: string
}

// Oldest first; the reader's own side is on the right.
// From xl only this list scrolls, so the reply box stays in view
export default function TicketMessages({ messages, userName }: TicketMessagesProps) {
  const readerIsSupport = userName !== undefined
  const scrollRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const count = messages.length
  const shownCount = useRef(count)

  // Start at the newest message, and go to each new one
  useLayoutEffect(() => {
    const box = scrollRef.current
    if (box) box.scrollTop = box.scrollHeight
    // Smaller screens scroll the whole page instead
    if (count > shownCount.current) endRef.current?.scrollIntoView({ block: 'nearest' })
    shownCount.current = count
  }, [count])

  return (
    <div
      ref={scrollRef}
      // log: screen readers hear new messages
      role="log"
      aria-label="Messages"
      tabIndex={0}
      className={cn(
        'focus-visible:outline-2 focus-visible:outline-line-secondary xl:flex xl:min-h-0 xl:flex-1 xl:flex-col xl:overflow-y-auto',
        // Admin: tinted from edge to edge, so the outline goes inside
        readerIsSupport ? 'bg-subtle p-5 focus-visible:-outline-offset-2' : 'rounded-card-sm xl:pr-2',
      )}
    >
      <ol className="flex flex-col gap-4 xl:mt-auto xl:shrink-0">
        {messages.map(({ id, fromSupport, message, createdAt }) => (
          <li
            key={id}
            className={cn(
              'flex flex-col gap-1.5',
              fromSupport === readerIsSupport ? 'items-end' : 'items-start',
            )}
          >
            <p className="flex flex-wrap items-center gap-2">
              {fromSupport && (
                <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-soft text-fg-brand">
                  <LifeBuoy className="size-4" aria-hidden="true" />
                </span>
              )}
              <span className="text-body font-semibold wrap-anywhere text-fg">
                {fromSupport ? 'Support team' : (userName ?? 'You')}
              </span>
              <time dateTime={createdAt} className="text-small text-fg-secondary">
                {formatDateTime(createdAt)}
              </time>
            </p>
            {/* Plain text only: React escapes it, pre-line keeps the line breaks */}
            <p
              className={cn(
                'max-w-11/12 rounded-card-sm px-4 py-2 text-body whitespace-pre-line wrap-anywhere sm:max-w-3/4',
                fromSupport === readerIsSupport
                  ? 'bg-primary text-on-brand'
                  : cn('text-fg', readerIsSupport ? 'bg-surface' : 'bg-subtle'),
              )}
            >
              {message}
            </p>
          </li>
        ))}
      </ol>
      {/* The margin keeps the last message above the sticky reply box */}
      <div ref={endRef} aria-hidden="true" className="scroll-mb-24 xl:scroll-mb-0" />
    </div>
  )
}
