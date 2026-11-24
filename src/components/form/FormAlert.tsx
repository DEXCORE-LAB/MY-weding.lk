import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { cn } from '../../utils/cn'

type FormAlertVariant = 'error' | 'success'

type FormAlertProps = {
  variant?: FormAlertVariant
  children: ReactNode
  className?: string
}

const variants = {
  error: { box: 'border-error bg-error-bg', icon: 'text-error', Icon: CircleAlert, role: 'alert' },
  success: {
    box: 'border-success bg-success-bg',
    icon: 'text-success',
    Icon: CircleCheck,
    role: 'status',
  },
} as const

// Render it conditionally so screen readers announce it
export default function FormAlert({ variant = 'error', children, className }: FormAlertProps) {
  const { box, icon, Icon, role } = variants[variant]

  return (
    <div
      role={role}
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
