import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

type TicketBackLinkProps = {
  to: string
  // "Back to …"
  place: string
}

// From an open ticket back to the list, on screens that show one at a time.
// Narrow phones only see "Back", so it fits next to "Close ticket"
export default function TicketBackLink({ to, place }: TicketBackLinkProps) {
  return (
    <Link
      to={to}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
      <span>
        Back <span className="sr-only min-[25rem]:not-sr-only">to {place}</span>
      </span>
    </Link>
  )
}
