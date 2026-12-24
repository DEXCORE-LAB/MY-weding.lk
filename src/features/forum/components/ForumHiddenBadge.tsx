import { EyeOff } from 'lucide-react'

type ForumHiddenBadgeProps = {
  label?: string
}

export default function ForumHiddenBadge({ label = 'Hidden by admin' }: ForumHiddenBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 self-start rounded-pill bg-warning-bg px-2.5 py-0.5 text-small font-medium text-fg">
      <EyeOff className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
      {label}
    </span>
  )
}
