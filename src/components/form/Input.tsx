import type { ComponentProps, ReactNode } from 'react'
import { useFormField } from './FormFieldContext'
import { cn } from '../../utils/cn'

type InputProps = ComponentProps<'input'> & {
  rightSlot?: ReactNode
}

// className goes on the wrapper (layout only)
export default function Input({
  ref,
  id,
  rightSlot,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const field = useFormField()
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
          'h-11 w-full rounded-input border-2 border-line-strong bg-surface px-4 text-body-lg text-fg sm:text-body',
          'placeholder:text-fg-tertiary',
          'focus:outline-2 focus:outline-offset-2 focus:outline-line-secondary',
          'aria-invalid:border-error aria-invalid:focus:outline-error',
          'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-tertiary',
          hasRightSlot && 'pr-11',
        )}
        {...props}
      />
      {hasRightSlot && (
        <div className="absolute inset-y-0 right-1.5 flex items-center [&_svg]:size-4.5">
          {rightSlot}
        </div>
      )}
    </div>
  )
}
