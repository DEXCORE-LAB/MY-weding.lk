import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

// Shared look for Button and ButtonLink, so they never drift apart

export type ButtonVariant = 'primary' | 'gradient' | 'outline' | 'secondary' | 'danger'

type TextShapeProps = {
  iconOnly?: false
  fullWidth?: boolean
  leftIcon?: ReactNode
}

// Icon goes in children; aria-label is required so screen readers get a name
type IconOnlyShapeProps = {
  iconOnly: true
  'aria-label': string
  fullWidth?: never
  leftIcon?: never
}

export type ButtonShapeProps = TextShapeProps | IconOnlyShapeProps

// not-disabled: matches links too (enabled: only matches form elements)
const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-brand transition not-disabled:hover:bg-secondary',
  // Main auth buttons only (login, register…), with fullWidth.
  // Mirrored gradient twice as wide: sliding it right shows it reversed on hover/focus.
  // Only the two gradient colours ever show, so white text stays >= 4.5:1 everywhere
  gradient:
    'bg-linear-to-r from-gradient-start via-gradient-end to-gradient-start bg-size-[200%_100%] bg-left text-on-brand transition-all duration-300 motion-reduce:transition-none not-disabled:hover:bg-right focus-visible:bg-right',
  outline:
    'border-2 border-line-secondary bg-transparent text-fg-brand transition not-disabled:hover:bg-subtle',
  secondary: 'border-2 border-line-default bg-subtle text-fg transition not-disabled:hover:bg-soft',
  danger: 'bg-danger text-on-action transition not-disabled:hover:brightness-90',
}

type ButtonStyleOptions = {
  variant?: ButtonVariant
  fullWidth?: boolean
  iconOnly?: boolean
}

export function buttonClasses({
  variant = 'primary',
  fullWidth = false,
  iconOnly = false,
}: ButtonStyleOptions) {
  return cn(
    // One size for every button, same height as inputs: 36px, 13px text, 14px icon
    'inline-flex h-9 items-center justify-center gap-2 rounded-pill text-button whitespace-nowrap',
    iconOnly ? 'w-9 px-0' : 'px-4',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
    '[&_svg]:size-3.5 [&_svg]:shrink-0',
    variantClasses[variant],
    fullWidth && 'w-full',
  )
}
