import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

type DetailRowProps = {
  icon: LucideIcon
  label: string
  children: ReactNode
}

// One <dt>/<dd> pair with an icon; use inside a <dl>
export default function DetailRow({ icon: Icon, label, children }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-soft text-fg-brand">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-small text-fg-secondary">{label}</dt>
        <dd className="text-body font-medium wrap-break-word text-fg">{children}</dd>
      </div>
    </div>
  )
}
