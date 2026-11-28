import type { ComponentProps } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'
import { buttonClasses, type ButtonShapeProps, type ButtonVariant } from './buttonStyles'

type ButtonProps = ComponentProps<'button'> &
  ButtonShapeProps & {
    variant?: ButtonVariant
    isLoading?: boolean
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
  const spinner = <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        buttonClasses({ variant, fullWidth, iconOnly }),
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
