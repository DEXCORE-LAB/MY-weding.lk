import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

type WeddingDetailCardProps = {
  icon: LucideIcon
  label: string
  // Main line, e.g. the time
  children: ReactNode
  // Smaller second line
  note?: ReactNode
}

// One card of the "Wedding details" section; use inside a <dl>
export default function WeddingDetailCard({
  icon: Icon,
  label,
  children,
  note,
}: WeddingDetailCardProps) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 rounded-card border border-line-subtle bg-surface p-6 text-center shadow-card dark:shadow-none">
      <dt className="flex flex-col items-center gap-3 text-label uppercase text-fg-brand">
        <span className="flex size-12 items-center justify-center rounded-pill border border-accent">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        {label}
      </dt>
      <dd className="max-w-full text-h4 wrap-break-word text-fg">{children}</dd>
      {note && <dd className="max-w-full text-body wrap-break-word text-fg-secondary">{note}</dd>}
    </div>
  )
}
