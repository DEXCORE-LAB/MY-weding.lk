import type { ComponentProps, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'outline' | 'secondary' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  isLoading?: boolean
  leftIcon?: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-linear-to-r from-secondary to-primary text-on-brand enabled:hover:brightness-90',
  outline:
    'border-2 border-line-secondary bg-transparent text-fg-secondary enabled:hover:bg-subtle',
  secondary: 'border-2 border-line-default bg-subtle text-fg enabled:hover:bg-soft',
  danger: 'bg-danger text-on-action enabled:hover:brightness-90',
}

// Icon (and spinner) size follows the button size
const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-button [&_svg]:size-4',
  md: 'h-10 px-4 text-button font-semibold [&_svg]:size-4.5',
  lg: 'h-12 px-6 text-body-lg font-semibold [&_svg]:size-5',
}

export default function Button({
  ref,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  leftIcon,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-pill transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
        '[&_svg]:shrink-0',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        isLoading && 'cursor-wait',
        disabled && !isLoading && 'cursor-not-allowed opacity-50',
        className,
      )}
      {...props}
    >
      {isLoading ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
    </button>
  )
}
