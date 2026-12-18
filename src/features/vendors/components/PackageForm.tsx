import { useId, useMemo, useState } from 'react'
import { useForm, useWatch, type Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { formatPrice } from '../../../utils/formatPrice'
import { getErrorMessage } from '../../../utils/getErrorMessage'
// N's money field and rules, reused as LP asked (rule 5); no tasks file changes
import MoneyField from '../../tasks/components/MoneyField'
import { optionalMoney } from '../../tasks/schemas/formFields'
import {
  ADVANCE_MAX,
  ADVANCE_MIN,
  PACKAGE_DESCRIPTION_MAX,
  buildPackageSchema,
  type PackageFormInput,
} from '../schemas/packageSchema'
import type { PackageFields } from '../types/package'
import type { CategoryAttribute } from '../types/vendor'
import PackageAttributeFields from './PackageAttributeFields'

type PackageFormProps = {
  // The vendor's category, from /categories matched by /vendor/me
  categoryName: string
  fields: readonly CategoryAttribute[]
  // Read once, when the form first renders
  defaultValues: PackageFormInput
  submitLabel: string
  // Throws on failure; the page shows its own success toast and moves on
  onSave: (values: PackageFields) => Promise<unknown>
  // The page's own error codes: a string goes in the alert, true = handled,
  // false = let the form handle it (fieldErrors or the backend message)
  onSaveError: (error: unknown) => string | boolean
}

const ADVANCE_OPTIONS = Array.from({ length: ADVANCE_MAX - ADVANCE_MIN + 1 }, (_, i) => {
  const percent = String(ADVANCE_MIN + i)
  return { value: percent, label: `${percent}%` }
})

// The package form for both create and edit (SMW-110)
export default function PackageForm({
  categoryName,
  fields,
  defaultValues,
  submitLabel,
  onSave,
  onSaveError,
}: PackageFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const descriptionCountId = useId()

  const resolver = useMemo(() => zodResolver(buildPackageSchema(fields)), [fields])
  // In form order, for the focus after server errors
  const fieldNames = useMemo<Path<PackageFormInput>[]>(
    () => [
      'name',
      'description',
      'price',
      'advancePercent',
      ...fields.map((field) => `attributes.${field.key}` as const),
    ],
    [fields],
  )

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormInput, unknown, PackageFields>({ resolver, defaultValues })

  const priceText = useWatch({ control, name: 'price' })
  const advanceText = useWatch({ control, name: 'advancePercent' })
  const descriptionText = useWatch({ control, name: 'description' })

  const price = optionalMoney.safeParse(priceText).data ?? null
  const advanceHint =
    price !== null && price > 0 && Number.isInteger(price) && advanceText !== ''
      ? `${formatPrice(Math.round((price * Number(advanceText)) / 100))} paid at booking`
      : `${ADVANCE_MIN}% to ${ADVANCE_MAX}% of the price, paid at booking`

  const onSubmit = async (values: PackageFields) => {
    setFormError(null)
    try {
      await onSave(values)
    } catch (error) {
      const handled = onSaveError(error)
      if (typeof handled === 'string') {
        setFormError(handled)
      } else if (handled) {
        // The page dealt with it
      } else if (applyFieldErrors(error, setError, fieldNames)) {
        // The server's order can differ from the form's
        const firstWrong = fieldNames.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        setFormError(getErrorMessage(error, "Couldn't save the package. Please try again."))
      }
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex max-w-2xl flex-col gap-5 rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-6"
    >
      {formError && <FormAlert>{formError}</FormAlert>}

      <FormField label="Package name" error={errors.name?.message}>
        <Input autoComplete="off" {...register('name')} />
      </FormField>

      <FormField label="Description (optional)" error={errors.description?.message}>
        <Textarea rows={4} aria-describedby={descriptionCountId} {...register('description')} />
        <CharacterCount
          id={descriptionCountId}
          count={descriptionText.length}
          max={PACKAGE_DESCRIPTION_MAX}
          subject="Your description"
        />
      </FormField>

      <MoneyField
        label="Price"
        hint="Total price in whole rupees, e.g. 85000"
        placeholder="85000"
        value={priceText}
        error={errors.price?.message}
        registration={register('price')}
      />

      <FormField label="Advance" hint={advanceHint} error={errors.advancePercent?.message}>
        <Select options={ADVANCE_OPTIONS} placeholder="Choose" {...register('advancePercent')} />
      </FormField>

      {fields.length > 0 && (
        <div className="border-t border-line-subtle pt-5">
          <fieldset>
            <legend className="mb-4 text-h4 text-fg">{categoryName} details</legend>
            <PackageAttributeFields
              fields={fields}
              register={register}
              errors={errors.attributes}
            />
          </fieldset>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
        <ButtonLink to={ROUTES.VENDOR_PACKAGES} variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  )
}
