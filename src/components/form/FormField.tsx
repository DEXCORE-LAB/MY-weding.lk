import { useId, type ReactNode } from 'react'
import { FormFieldContext } from './FormFieldContext'
import FormError from './FormError'
import { cn } from '../../utils/cn'

type FormFieldProps = {
  label: string
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}

export default function FormField({ label, error, hint, children, className }: FormFieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <FormFieldContext value={{ id, describedBy, invalid: Boolean(error) }}>
      <div className={cn('flex flex-col gap-1.5', className)}>
        <label htmlFor={id} className="text-body font-semibold text-fg">
          {label}
        </label>
        {children}
        {hint && (
          <p id={hintId} className="text-small text-fg-secondary">
            {hint}
          </p>
        )}
        <FormError id={errorId}>{error}</FormError>
      </div>
    </FormFieldContext>
  )
}
