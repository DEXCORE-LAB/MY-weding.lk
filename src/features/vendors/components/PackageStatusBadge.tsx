import { CircleCheck, EyeOff, PencilLine, type LucideIcon } from 'lucide-react'
import type { PackageStatus } from '../types/package'
import { cn } from '../../../utils/cn'

type BadgeStyle = { label: string; icon: LucideIcon; badge: string; iconColor: string }

// Status colour on the icon and background only; the text stays text-fg for contrast
const STYLES: Record<PackageStatus, BadgeStyle> = {
  DRAFT: {
    label: 'Draft',
    icon: PencilLine,
    badge: 'bg-subtle',
    iconColor: 'text-fg-secondary',
  },
  PUBLISHED: {
    label: 'Published',
    icon: CircleCheck,
    badge: 'bg-success-bg',
    iconColor: 'text-success',
  },
  // Unpublished shows as Draft; only the label changes (LP, SMW-148)
  UNPUBLISHED: {
    label: 'Draft',
    icon: EyeOff,
    badge: 'bg-warning-bg',
    iconColor: 'text-warning',
  },
}

export default function PackageStatusBadge({ status }: { status: PackageStatus }) {
  const { label, icon: Icon, badge, iconColor } = STYLES[status]

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-small font-medium text-fg',
        badge,
      )}
    >
      <Icon className={cn('size-3.5', iconColor)} aria-hidden="true" />
      {label}
    </span>
  )
}
