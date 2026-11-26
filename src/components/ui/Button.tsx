import type { ComponentProps, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'gradient' | 'outline' | 'secondary' | 'danger'

type BaseButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  isLoading?: boolean
}

type TextButtonProps = {
  iconOnly?: false
  fullWidth?: boolean
  leftIcon?: ReactNode
}

// Icon goes in children; aria-label is required so screen readers get a name
type IconOnlyButtonProps = {
  iconOnly: true
  'aria-label': string
  fullWidth?: never
  leftIcon?: never
}

type ButtonProps = BaseButtonProps & (TextButtonProps | IconOnlyButtonProps)

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-brand enabled:hover:bg-secondary',
  // Main auth buttons only (login, register…), with fullWidth
  gradient: 'bg-linear-to-r from-secondary to-primary text-on-brand enabled:hover:brightness-90',
  outline:
    'border-2 border-line-secondary bg-transparent text-fg-secondary enabled:hover:bg-subtle',
  secondary: 'border-2 border-line-default bg-subtle text-fg enabled:hover:bg-soft',
  danger: 'bg-danger text-on-action enabled:hover:brightness-90',
}

export default function Button({
  ref,
  variant = 'primary',
  fullWidth = false,
  isLoading = false,
  iconOnly = false,
  leftIcon,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const spinner = <LoaderCircle className="animate-spin" aria-hidden="true" />

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        // One size for every button, same height as inputs: 36px, 13px text, 14px icon
        'inline-flex h-9 items-center justify-center gap-2 rounded-pill text-button transition',
        iconOnly ? 'w-9 px-0' : 'px-4',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
        '[&_svg]:size-3.5 [&_svg]:shrink-0',
        variantClasses[variant],
        fullWidth && 'w-full',
        isLoading && 'cursor-wait',
        disabled && !isLoading && 'cursor-not-allowed opacity-50',
        className,
      )}
      {...props}
    >
      {iconOnly ? (
        isLoading ? spinner : children
      ) : (
        <>
          {isLoading ? spinner : leftIcon}
          {children}
        </>
      )}
    </button>
  )
}
