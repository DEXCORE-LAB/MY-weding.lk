import { useState, type ComponentProps } from 'react'
import { useFormField } from './FormFieldContext'
import { cn } from '../../utils/cn'

type CodeInputProps = Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'autoComplete' | 'maxLength'
> & {
  value: string
  // Always digits only, at most `length` of them
  onChange: (value: string) => void
  length?: number
}

// Keeps the digits of whatever was typed or pasted ("123 456", "Code: 123456")
function toCode(text: string, length: number) {
  return text.replace(/[^0-9]/g, '').slice(0, length)
}

// SMW-93. One real input (one label, one value for screen readers, paste and
// autofill just work) lying invisible over boxes that are only drawn.
// Controlled: use it with React Hook Form's Controller. className goes on the wrapper
export default function CodeInput({
  ref,
  id,
  value,
  onChange,
  length = 6,
  disabled,
  className,
  onFocus,
  onBlur,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CodeInputProps) {
  const field = useFormField()
  const [focused, setFocused] = useState(false)
  const invalid = Boolean(ariaInvalid ?? field?.invalid)
  // The box the next digit goes into (the last one once it's full)
  const activeIndex = Math.min(value.length, length - 1)

  // Boxes don't match the hidden text's caret, so editing always happens at the end
  const caretToEnd = (input: HTMLInputElement) => {
    const end = input.value.length
    input.setSelectionRange(end, end)
  }

  return (
    <div className={cn('relative flex w-fit gap-2', className)}>
      <input
        ref={ref}
        id={id ?? field?.id}
        type="text"
        // Numeric keypad on phones; pattern helps older iOS pick it
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        // No maxLength: it would cut a pasted "123 456" before we strip the space
        value={value}
        onChange={(event) => onChange(toCode(event.target.value, length))}
        onFocus={(event) => {
          setFocused(true)
          caretToEnd(event.currentTarget)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        onPointerUp={(event) => caretToEnd(event.currentTarget)}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={ariaDescribedBy ?? field?.describedBy}
        className={cn(
          // Invisible but still focusable, typeable and pasteable; 16px stops iPhone zoom
          'absolute inset-0 size-full bg-transparent text-body-lg text-transparent caret-transparent',
          // forced-color-adjust: High Contrast mode would otherwise show the hidden text
          'outline-none selection:bg-transparent forced-color-adjust-none',
          disabled ? 'cursor-not-allowed' : 'cursor-text',
        )}
        {...props}
      />
      {Array.from({ length }, (_, index) => {
        const digit = value[index]
        const active = focused && index === activeIndex
        return (
          <div
            key={index}
            aria-hidden="true"
            className={cn(
              'flex h-12 w-10 items-center justify-center rounded-input border text-h3 sm:w-11',
              invalid ? 'border-error' : 'border-line-strong',
              disabled ? 'bg-subtle text-fg-tertiary' : 'bg-surface text-fg',
              active && 'outline-2 outline-offset-2',
              active && (invalid ? 'outline-error' : 'outline-line-secondary'),
            )}
          >
            {digit ??
              (active && <span className="h-5 w-px bg-fg motion-safe:animate-pulse" />)}
          </div>
        )
      })}
    </div>
  )
}
