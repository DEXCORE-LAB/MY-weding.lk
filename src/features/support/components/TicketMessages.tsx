import { cn } from '../../../utils/cn'
import type { SupportMessage } from '../types/support'
import { formatDateTime } from '../utils/formatDateTime'

type TicketMessagesProps = {
  messages: SupportMessage[]
}

// Oldest first; mine on the right, support on the left
export default function TicketMessages({ messages }: TicketMessagesProps) {
  return (
    <ol className="flex flex-col gap-4">
      {messages.map(({ id, fromSupport, message, createdAt }) => (
        <li
          key={id}
          className={cn('flex flex-col gap-1', fromSupport ? 'items-start' : 'items-end')}
        >
          <p className="text-small text-fg-secondary">
            <span className="font-semibold text-fg">{fromSupport ? 'Support team' : 'You'}</span>{' '}
            <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
          </p>
          {/* Plain text only: React escapes it, pre-line keeps the line breaks */}
          <p
            className={cn(
              'max-w-11/12 rounded-card-sm px-4 py-3 text-body whitespace-pre-line wrap-break-word sm:max-w-3/4',
              fromSupport ? 'bg-subtle text-fg' : 'bg-primary text-on-brand',
            )}
          >
            {message}
          </p>
        </li>
      ))}
    </ol>
  )
}
