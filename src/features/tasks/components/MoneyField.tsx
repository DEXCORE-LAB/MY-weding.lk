import type { UseFormRegisterReturn } from 'react-hook-form'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import { optionalMoney } from '../schemas/formFields'
import { formatMoney } from '../utils/formatMoney'
import { removeCommasFromInput } from '../utils/moneyInput'

type MoneyFieldProps = {
  label: string
  // Shown while there's no valid amount
  hint: string
  placeholder: string
  error?: string
  // What's in the field now (useWatch), for the hint
  value: string
  registration: UseFormRegisterReturn
  'data-autofocus'?: boolean
}

// Every money field: plain digits inside, the formatted amount in the hint
export default function MoneyField({
  label,
  hint,
  placeholder,
  error,
  value,
  registration,
  'data-autofocus': autoFocus,
}: MoneyFieldProps) {
  const amount = error ? null : (optionalMoney.safeParse(value).data ?? null)

  return (
    <FormField label={label} hint={amount === null ? hint : formatMoney(amount)} error={error}>
      <Input
        data-autofocus={autoFocus}
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        {...registration}
        onChange={(event) => {
          // Before the form reads it
          removeCommasFromInput(event.target)
          return registration.onChange(event)
        }}
      />
    </FormField>
  )
}
