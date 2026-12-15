import type { UseFormRegisterReturn } from 'react-hook-form'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import { useVendorCategoryNames } from '../hooks/useVendorCategoryNames'
import OptionsLoadError from './OptionsLoadError'

type VendorCategoryFieldProps = {
  registration: UseFormRegisterReturn
  error?: string
  // Active package: the backend won't allow a change
  locked?: boolean
  // Edit form: the task's category, kept as an option even if it's no longer offered
  currentId?: number | null
}

export default function VendorCategoryField({
  registration,
  error,
  locked = false,
  currentId = null,
}: VendorCategoryFieldProps) {
  const { categories, isNoLongerOffered } = useVendorCategoryNames()

  const options = (categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))
  if (currentId !== null && isNoLongerOffered(currentId)) {
    // Otherwise the select would look empty and the choice would be lost on save
    options.unshift({ value: String(currentId), label: 'No longer offered (current)' })
  }

  return (
    <div className="flex flex-col gap-2">
      <FormField
        label="Vendor category"
        error={error}
        hint={locked ? 'Locked while a vendor package is selected' : undefined}
      >
        {/* Mounted only with its options, so the form's value shows as selected */}
        {categories.isSuccess ? (
          <Select
            placeholder="Choose a category"
            options={options}
            {...registration}
            disabled={locked}
          />
        ) : (
          <Select
            placeholder={categories.isError ? 'Categories unavailable' : 'Loading categories…'}
            options={[]}
            disabled
          />
        )}
      </FormField>
      {categories.isError && (
        <OptionsLoadError
          message="Couldn't load the vendor categories."
          onRetry={() => categories.refetch()}
          isRetrying={categories.isFetching}
        />
      )}
    </div>
  )
}
