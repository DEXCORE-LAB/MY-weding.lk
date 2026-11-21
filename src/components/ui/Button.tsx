import type { ComponentProps, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'outline' | 'secondary' | 'danger'
type ButtonSize = 'md' | 'lg'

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

const sizeClasses: Record<ButtonSize, string> = {
  md: 'h-12 px-6 text-button font-semibold',
  lg: 'h-14 px-8 text-body-lg font-semibold',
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
        '[&_svg]:size-5 [&_svg]:shrink-0',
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
