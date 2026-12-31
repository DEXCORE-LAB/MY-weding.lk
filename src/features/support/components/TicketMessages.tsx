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

// This close to the end counts as reading the newest message
const NEAR_END = 40

// From xl the list itself scrolls. Smaller screens: the box around it, with the ticket's header
function scrollBoxes(list: HTMLElement | null) {
  return list?.parentElement ? [list, list.parentElement] : []
}

function showNewest(boxes: HTMLElement[]) {
  boxes.forEach((box) => {
    box.scrollTop = box.scrollHeight
  })
}

// Oldest first; the reader's own side is on the right.
// Only the messages scroll, so the reply box stays in view
export default function TicketMessages({ messages, userName }: TicketMessagesProps) {
  const readerIsSupport = userName !== undefined
  const listRef = useRef<HTMLDivElement>(null)
  const atNewest = useRef(true)
  const count = messages.length

  // Start at the newest message, and go to each new one
  useLayoutEffect(() => {
    atNewest.current = true
    showNewest(scrollBoxes(listRef.current))
  }, [count])

  // Less room (keyboard, a longer reply): keep the newest message in view if it was
  useLayoutEffect(() => {
    const boxes = scrollBoxes(listRef.current)
    const heights = new Map(boxes.map((box) => [box, box.clientHeight]))

    const onScroll = (event: Event) => {
      const box = event.currentTarget as HTMLElement
      // Just resized: the observer below handles it
      if (box.clientHeight !== heights.get(box)) return
      atNewest.current = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_END
    }
    const observer = new ResizeObserver(() => {
      boxes.forEach((box) => heights.set(box, box.clientHeight))
      if (atNewest.current) showNewest(boxes)
    })

    boxes.forEach((box) => {
      box.addEventListener('scroll', onScroll, { passive: true })
      observer.observe(box)
    })
    return () => {
      observer.disconnect()
      boxes.forEach((box) => box.removeEventListener('scroll', onScroll))
    }
  }, [])

  return (
    <div
      ref={listRef}
      // log: screen readers hear new messages
      role="log"
      aria-label="Messages"
      tabIndex={0}
      className={cn(
        'flex shrink-0 grow flex-col focus-visible:outline-2 focus-visible:outline-line-secondary xl:min-h-0 xl:flex-1 xl:overflow-y-auto',
        // Admin: tinted from edge to edge, so the outline goes inside
        readerIsSupport ? 'bg-subtle p-5 focus-visible:-outline-offset-2' : 'rounded-card-sm xl:pr-2',
      )}
    >
      <ol className="mt-auto flex shrink-0 flex-col gap-4">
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
    </div>
  )
}
