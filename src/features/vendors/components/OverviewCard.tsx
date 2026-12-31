import { useId, type ReactNode } from 'react'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import Skeleton from '../../../components/ui/Skeleton'

type OverviewCardProps = {
  icon: LucideIcon
  title: string
  // undefined = still loading
  value?: ReactNode
  // Line under the number, only shown once it has loaded
  note?: ReactNode
  link: { label: string; to: string }
  // Set when the data failed; the card shows a retry instead of the number
  error?: { onRetry: () => void; isRetrying: boolean }
}

// One overview tile (SMW-149). Same order on every screen: icon, title, number, note, link,
// all left aligned, so the cards line up when they stack on phones
export default function OverviewCard({ icon: Icon, title, value, note, link, error }: OverviewCardProps) {
  const titleId = useId()

  let body
  if (error) {
    body = (
      <div className="flex flex-col items-start gap-2">
        <p role="alert" className="text-body text-fg-secondary">
          Couldn&apos;t load this number.
        </p>
        <Button variant="outline" isLoading={error.isRetrying} onClick={error.onRetry}>
          Try again
        </Button>
      </div>
    )
  } else if (value === undefined) {
    body = (
      <div className="flex flex-col gap-2" aria-hidden="true">
        <Skeleton className="h-8 w-16 rounded-pill" />
        <Skeleton className="h-4 w-40 rounded-pill" />
      </div>
    )
  } else {
    body = (
      <div className="flex flex-col gap-1">
        <p className="text-h1 text-fg">{value}</p>
        {note && <p className="text-body text-fg-secondary">{note}</p>}
      </div>
    )
  }

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={value === undefined && !error ? true : undefined}
      className="flex h-full flex-col items-start gap-4 rounded-card-sm border border-line-subtle bg-surface p-5 sm:p-6"
    >
      {/* Figma card: icon on top, small uppercase label, then the big number */}
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-fg-brand"
      >
        <Icon className="size-5" />
      </span>

      <div className="flex flex-col gap-2">
        <h2 id={titleId} className="text-label text-fg-secondary uppercase">
          {title}
        </h2>
        {body}
      </div>

      {/* mt-auto keeps the links level when the cards sit side by side */}
      <ButtonLink to={link.to} variant="outline" className="mt-auto">
        {link.label}
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
    </section>
  )
}
