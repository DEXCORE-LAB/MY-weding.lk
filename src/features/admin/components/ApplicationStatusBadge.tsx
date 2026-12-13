import { CircleCheck, CircleX, Clock } from 'lucide-react'
import type { VendorApplicationStatus } from '../types/vendorApplication'
import { cn } from '../../../utils/cn'

const STATUS = {
  PENDING: { label: 'Pending', icon: Clock, classes: 'bg-warning-bg [&_svg]:text-warning' },
  APPROVED: { label: 'Approved', icon: CircleCheck, classes: 'bg-success-bg [&_svg]:text-success' },
  REJECTED: { label: 'Rejected', icon: CircleX, classes: 'bg-error-bg [&_svg]:text-error' },
} as const

// Status colour on the icon only: small coloured text is below 4.5:1 on these backgrounds
export default function ApplicationStatusBadge({ status }: { status: VendorApplicationStatus }) {
  const { label, icon: Icon, classes } = STATUS[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-small font-medium text-fg',
        classes,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  )
}
