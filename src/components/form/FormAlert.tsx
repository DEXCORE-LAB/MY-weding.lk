import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { cn } from '../../utils/cn'

type FormAlertVariant = 'error' | 'success' | 'info'

type FormAlertProps = {
  variant?: FormAlertVariant
  children: ReactNode
  className?: string
  // false = no live region role, for text that changes while shown (e.g. a countdown);
  // the caller then announces it itself (SMW-106). Default true
  announce?: boolean
}

const variants = {
  error: { box: 'border-error bg-error-bg', icon: 'text-error', Icon: CircleAlert, role: 'alert' },
  success: {
    box: 'border-success bg-success-bg',
    icon: 'text-success',
    Icon: CircleCheck,
    role: 'status',
  },
  // Not a failure, just something to know (e.g. "under review"). No info colour token, so brand
  info: {
    box: 'border-line-secondary bg-subtle',
    icon: 'text-fg-brand',
    Icon: Info,
    role: 'status',
  },
} as const

// Render it conditionally so screen readers announce it
export default function FormAlert({
  variant = 'error',
  children,
  className,
  announce = true,
}: FormAlertProps) {
  const { box, icon, Icon, role } = variants[variant]

  return (
    <div
      role={announce ? role : undefined}
      // One line = 36px like inputs; longer messages grow
      className={cn(
        'flex min-h-9 items-center rounded-card-sm border px-4 py-1.5 text-body',
        box,
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {/* Icon box is one line tall, so it lines up with the first line */}
        <span className="flex h-lh shrink-0 items-center">
          <Icon className={cn('size-4.5', icon)} aria-hidden="true" />
        </span>
        <p className="font-semibold text-fg">{children}</p>
      </div>
    </div>
  )
}
