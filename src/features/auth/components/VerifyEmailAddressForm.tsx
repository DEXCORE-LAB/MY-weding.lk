import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '../../../components/ui/Button'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import {
  verifyEmailAddressSchema,
  type VerifyEmailAddressFormValues,
} from '../schemas/verifyEmailSchema'

type VerifyEmailAddressFormProps = {
  defaultEmail?: string
  onSubmit: (email: string) => void
}

// SMW-93. Asks which email the code went to. No request here: the code form sends both
export default function VerifyEmailAddressForm({
  defaultEmail = '',
  onSubmit,
}: VerifyEmailAddressFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyEmailAddressFormValues>({
    resolver: zodResolver(verifyEmailAddressSchema),
    defaultValues: { email: defaultEmail },
  })

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(values.email))}
      noValidate
      className="flex flex-col gap-5"
    >
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          // Back from "Use a different email": the button they clicked is gone
          autoFocus={defaultEmail !== ''}
          {...register('email')}
        />
      </FormField>

      <Button type="submit" variant="gradient" fullWidth>
        Continue
      </Button>
    </form>
  )
}
