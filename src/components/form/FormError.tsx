import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { cn } from '../../utils/cn'

type FormErrorProps = {
  id?: string
  children?: ReactNode
  className?: string
}

// Announced via the input's aria-describedby, not role="alert"
export default function FormError({ id, children, className }: FormErrorProps) {
  if (!children) return null

  return (
    <p id={id} className={cn('flex items-center gap-1.5 text-small text-error', className)}>
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}
