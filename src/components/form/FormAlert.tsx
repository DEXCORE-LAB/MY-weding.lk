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
      className={cn('flex items-start gap-3 rounded-card-sm border px-4 py-3', box, className)}
    >
      <Icon className={cn('mt-px size-4.5 shrink-0', icon)} aria-hidden="true" />
      <p className="text-body font-semibold text-fg">{children}</p>
    </div>
  )
}
