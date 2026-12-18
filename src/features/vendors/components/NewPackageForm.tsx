import { useId, useMemo, useState } from 'react'
import { useForm, useWatch, type Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { formatPrice } from '../../../utils/formatPrice'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
// N's money field and rules, reused as LP asked (rule 5); no tasks file changes
import MoneyField from '../../tasks/components/MoneyField'
import { optionalMoney } from '../../tasks/schemas/formFields'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { packageKeys } from '../hooks/packageKeys'
import { useCreatePackage } from '../hooks/useCreatePackage'
import {
  ADVANCE_MAX,
  ADVANCE_MIN,
  PACKAGE_DESCRIPTION_MAX,
  buildPackageSchema,
  emptyPackageForm,
  type PackageFormInput,
} from '../schemas/packageSchema'
import type { PackageCreateRequest } from '../types/package'
import type { CategoryAttribute } from '../types/vendor'
import PackageAttributeFields from './PackageAttributeFields'

type NewPackageFormProps = {
  // The vendor's category, from /categories matched by /vendor/me
  categoryName: string
  fields: readonly CategoryAttribute[]
}

const ADVANCE_OPTIONS = Array.from({ length: ADVANCE_MAX - ADVANCE_MIN + 1 }, (_, i) => {
  const percent = String(ADVANCE_MIN + i)
  return { value: percent, label: `${percent}%` }
})

export default function NewPackageForm({ categoryName, fields }: NewPackageFormProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const createPackage = useCreatePackage()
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
  } = useForm<PackageFormInput, unknown, PackageCreateRequest>({
    resolver,
    defaultValues: emptyPackageForm(fields),
  })

  const priceText = useWatch({ control, name: 'price' })
  const advanceText = useWatch({ control, name: 'advancePercent' })
  const descriptionText = useWatch({ control, name: 'description' })

  const price = optionalMoney.safeParse(priceText).data ?? null
  const advanceHint =
    price !== null && price > 0 && Number.isInteger(price) && advanceText !== ''
      ? `${formatPrice(Math.round((price * Number(advanceText)) / 100))} paid at booking`
      : `${ADVANCE_MIN}% to ${ADVANCE_MAX}% of the price, paid at booking`

  const onSubmit = async (body: PackageCreateRequest) => {
    setFormError(null)
    try {
      const saved = await createPackage.mutateAsync(body)
      notify.success(`"${saved.name}" saved as a draft. Publish it when you're ready.`)
      navigate(ROUTES.VENDOR_PACKAGES)
    } catch (error) {
      const code = getErrorCode(error)
      if (code === PACKAGE_ERROR_CODES.PACKAGE_LIMIT_REACHED) {
        // Another tab used the last place; the page then shows the limit state
        notify.error(
          `You've used all ${PUBLIC_PACKAGE_LIMIT} packages. Delete one to add another.`,
        )
        void queryClient.invalidateQueries({ queryKey: packageKeys.own() })
      } else if (code === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) {
        setFormError("Your vendor account isn't approved right now, so you can't add packages.")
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
          Save as draft
        </Button>
        <ButtonLink to={ROUTES.VENDOR_PACKAGES} variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  )
}
