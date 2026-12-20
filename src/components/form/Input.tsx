import type { ComponentProps, ReactNode } from 'react'
import { useFormField } from './FormFieldContext'
import { cn } from '../../utils/cn'

type InputProps = ComponentProps<'input'> & {
  // Decorative and not clickable (e.g. a "+94" prefix or an icon): hidden from screen
  // readers and clicks go through to the input, so say it in the label or hint too
  leftSlot?: ReactNode
  rightSlot?: ReactNode
}

// className goes on the wrapper (layout only)
export default function Input({
  ref,
  id,
  leftSlot,
  rightSlot,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const field = useFormField()
  const hasLeftSlot = Boolean(leftSlot)
  const hasRightSlot = Boolean(rightSlot)

  return (
    <div className={cn('relative', className)}>
      <input
        ref={ref}
        id={id ?? field?.id}
        aria-invalid={ariaInvalid ?? (field?.invalid || undefined)}
        aria-describedby={ariaDescribedBy ?? field?.describedBy}
        className={cn(
          // 16px on mobile stops iPhone zoom
          'h-9 w-full rounded-input border border-line-strong bg-surface px-4 text-body-lg text-fg sm:text-body',
          'placeholder:text-fg-placeholder',
          'focus:outline-2 focus:outline-offset-2 focus:outline-line-secondary',
          'aria-invalid:border-error aria-invalid:focus:outline-error',
          'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-tertiary',
          // peer: the left slot greys out with a disabled input
          hasLeftSlot && 'peer pl-13',
          hasRightSlot && 'pr-11',
        )}
        {...props}
      />
      {hasLeftSlot && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-body-lg text-fg-secondary peer-disabled:text-fg-tertiary sm:text-body [&_svg]:size-4.5"
        >
          {leftSlot}
        </div>
      )}
      {hasRightSlot && (
        <div className="absolute inset-y-0 right-1.5 flex items-center [&_svg]:size-4.5">
          {rightSlot}
        </div>
      )}
    </div>
  )
}
