import type { FieldValues, Path, Resolver } from 'react-hook-form'

// A half-typed date reads as '', so it would be saved as no date. Only the input knows.
// Any bad value will do: optionalDate turns it into "Enter a valid date"
export function rejectHalfTypedDate<TInput extends FieldValues, TOutput>(
  resolver: Resolver<TInput, unknown, TOutput>,
  name: Path<TInput>,
): Resolver<TInput, unknown, TOutput> {
  return (values, context, options) => {
    const input = options.fields[name]?.ref
    const isHalfTyped = input instanceof HTMLInputElement && input.validity.badInput
    return resolver(isHalfTyped ? { ...values, [name]: 'half-typed' } : values, context, options)
  }
}
