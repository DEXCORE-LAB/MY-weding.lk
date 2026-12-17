import type { UseFormRegisterReturn } from 'react-hook-form'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import MoneyField from './MoneyField'

type Field = {
  registration: UseFormRegisterReturn
  error?: string
}

type ExternalVendorFieldsProps = {
  name: Field
  contact: Field
  price: Field & { value: string }
}

// Outside vendor box: the same in the add form and the "Change status" dialog
export default function ExternalVendorFields({ name, contact, price }: ExternalVendorFieldsProps) {
  return (
    <div className="flex flex-col gap-4 rounded-card-sm bg-subtle p-4">
      <FormField label="Vendor name" error={name.error}>
        <Input autoComplete="off" {...name.registration} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Contact (optional)" hint="Phone number or email" error={contact.error}>
          <Input autoComplete="off" {...contact.registration} />
        </FormField>
        <MoneyField
          label="Vendor price (optional)"
          hint="In LKR"
          placeholder="e.g. 25000"
          {...price}
        />
      </div>
    </div>
  )
}
