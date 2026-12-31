import type { UseFormRegisterReturn } from 'react-hook-form'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import { PHONE_TEXTS as TEXTS } from '../constants/phoneTexts'
import { cleanPhoneInput, isSavedForeignPhone } from '../utils/phone'

type PhoneFieldProps = {
  label: string
  error?: string
  // What the form holds now
  value: string
  // From the backend; null when adding or when there was none
  saved: string | null
  // From register()
  field: UseFormRegisterReturn
}

// Fixed +94 and the other 9 digits. A saved foreign number shows in full, without the +94
export default function PhoneField({ label, error, value, saved, field }: PhoneFieldProps) {
  const isForeign = isSavedForeignPhone(value, saved)

  return (
    <FormField label={label} hint={isForeign ? TEXTS.foreignHint : TEXTS.hint} error={error}>
      <Input
        type="tel"
        inputMode="tel"
        autoComplete="off"
        placeholder={TEXTS.placeholder}
        leftSlot={isForeign ? undefined : '+94'}
        {...field}
        onChange={(event) => {
          const cleaned = cleanPhoneInput(event.target.value)
          // Only when it differs: setting the value moves the cursor to the end
          if (cleaned !== event.target.value) event.target.value = cleaned
          return field.onChange(event)
        }}
      />
    </FormField>
  )
}
