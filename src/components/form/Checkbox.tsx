import { useId, type ComponentProps, type ReactNode } from 'react'
import FormError from './FormError'
import { cn } from '../../utils/cn'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  // Can hold links (e.g. Terms); clicking the text ticks the box
  label: ReactNode
  error?: string
}

// Label sits beside the box, so this doesn't go inside a FormField.
// className goes on the wrapper (layout only)
export default function Checkbox({
  ref,
  id,
  label,
  error,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = error ? `${inputId}-error` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-start gap-2.5">
        {/* Native box: keyboard, forced colours and dark mode (color-scheme) work for free */}
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={ariaDescribedBy ?? errorId}
          className={cn(
            // mt-0.5 lines the box up with the first line of the label
            'peer mt-0.5 size-4.5 shrink-0 cursor-pointer accent-secondary',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
            'aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-error',
            'disabled:cursor-not-allowed',
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className="cursor-pointer text-body text-fg peer-disabled:cursor-not-allowed peer-disabled:text-fg-tertiary"
        >
          {label}
        </label>
      </div>
      {/* ml-7 = box + gap, so the error starts under the label text */}
      <FormError id={errorId} className="ml-7">
        {error}
      </FormError>
    </div>
  )
}
