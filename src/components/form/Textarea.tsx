import type { ComponentProps } from 'react'
import { useFormField } from './FormFieldContext'
import { cn } from '../../utils/cn'

type TextareaProps = ComponentProps<'textarea'>

// Same look as Input; className goes on the textarea (layout only)
export default function Textarea({
  ref,
  id,
  rows = 5,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...props
}: TextareaProps) {
  const field = useFormField()
  // Added to FormField's hint/error ids, so e.g. a character count can be linked too
  const describedBy = [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined

  return (
    <textarea
      ref={ref}
      id={id ?? field?.id}
      rows={rows}
      aria-invalid={ariaInvalid ?? (field?.invalid || undefined)}
      aria-describedby={describedBy}
      className={cn(
        // 16px on mobile stops iPhone zoom
        'block min-h-24 w-full resize-y rounded-input border border-line-strong bg-surface px-4 py-2 text-body-lg text-fg sm:text-body',
        'placeholder:text-fg-placeholder',
        'focus:outline-2 focus:outline-offset-2 focus:outline-line-secondary',
        'aria-invalid:border-error aria-invalid:focus:outline-error',
        'disabled:cursor-not-allowed disabled:resize-none disabled:bg-subtle disabled:text-fg-tertiary',
        className,
      )}
      {...props}
    />
  )
}
