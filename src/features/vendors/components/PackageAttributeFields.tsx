import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import Checkbox from '../../../components/form/Checkbox'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import type { PackageFormInput } from '../schemas/packageSchema'
import type { CategoryAttribute } from '../types/vendor'

type PackageAttributeFieldsProps = {
  // The vendor's category fields, in the backend's order
  fields: readonly CategoryAttribute[]
  register: UseFormRegister<PackageFormInput>
  errors: FieldErrors<PackageFormInput>['attributes']
}

const inputModes = { INTEGER: 'numeric', DECIMAL: 'decimal', TEXT: 'text' } as const

// One field per category attribute: a checkbox for yes/no, a text box otherwise
export default function PackageAttributeFields({
  fields,
  register,
  errors,
}: PackageAttributeFieldsProps) {
  if (fields.length === 0) return null

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field) => {
        const name = `attributes.${field.key}` as const
        const error = errors?.[field.key]?.message

        if (field.dataType === 'BOOLEAN') {
          return <Checkbox key={field.key} label={field.label} error={error} {...register(name)} />
        }

        const label = field.required ? field.label : `${field.label} (optional)`
        return (
          <FormField
            key={field.key}
            label={label}
            hint={field.unit ? `In ${field.unit}` : undefined}
            error={error}
          >
            <Input inputMode={inputModes[field.dataType]} autoComplete="off" {...register(name)} />
          </FormField>
        )
      })}
    </div>
  )
}
