import type { ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import { useFormField } from './FormFieldContext'
import { cn } from '../../utils/cn'

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = Omit<ComponentProps<'select'>, 'children'> & {
  options: SelectOption[]
  placeholder?: string
}

// className goes on the wrapper (layout only)
export default function Select({
  ref,
  id,
  options,
  placeholder,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...props
}: SelectProps) {
  const field = useFormField()

  return (
    <div className={cn('relative', className)}>
      <select
        ref={ref}
        id={id ?? field?.id}
        aria-invalid={ariaInvalid ?? (field?.invalid || undefined)}
        aria-describedby={ariaDescribedBy ?? field?.describedBy}
        className={cn(
          // Same look as Input; 16px on mobile stops iPhone zoom
          'peer h-9 w-full appearance-none rounded-input border border-line-strong bg-surface pr-11 pl-4 text-body-lg text-fg sm:text-body',
          // Grey text while the empty placeholder option is chosen
          "has-[option[value='']:checked]:text-fg-placeholder",
          'focus:outline-2 focus:outline-offset-2 focus:outline-line-secondary',
          'aria-invalid:border-error aria-invalid:focus:outline-error',
          'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-tertiary',
        )}
        {...props}
      >
        {placeholder !== undefined && (
          <option value="" className="bg-surface text-fg">
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-surface text-fg">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-4.5 -translate-y-1/2 text-fg-secondary peer-disabled:text-fg-tertiary"
      />
    </div>
  )
}
