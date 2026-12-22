import { useId, useState } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import Button from '../../../components/ui/Button'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import { DISTRICTS, isDistrict } from '../../../constants/districts'
import { cn } from '../../../utils/cn'
import type { VendorCategory, VendorFilters } from '../types/vendor'

type FilterSidebarProps = {
  value: VendorFilters
  onChange: (filters: VendorFilters) => void
  onReset: () => void
  categories: VendorCategory[]
  className?: string
}

// Empty input -> undefined, so the filter is off
function toNumber(raw: string) {
  return raw === '' ? undefined : Number(raw)
}

function priceError(price?: number) {
  return price !== undefined && price < 0 ? 'Enter 0 or more' : undefined
}

// className is for layout only
export default function FilterSidebar({
  value,
  onChange,
  onReset,
  categories,
  className,
}: FilterSidebarProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const today = new Date().toLocaleDateString('en-CA') // yyyy-mm-dd, local time

  const update = (patch: Partial<VendorFilters>) => onChange({ ...value, ...patch })
  const activeCount = Object.values(value).filter((v) => v !== undefined && v !== '').length

  const { minPrice, maxPrice } = value
  const rangeError =
    minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice
      ? "Max is lower than min, so it's ignored."
      : undefined

  return (
    <div className={className}>
      {/* Mobile only: shows or hides the panel in place */}
      <Button
        variant="secondary"
        fullWidth
        className="lg:@4xl:hidden"
        leftIcon={<SlidersHorizontal />}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {activeCount > 0 ? `Filters (${activeCount})` : 'Filters'}
      </Button>

      <section
        id={panelId}
        aria-label="Filters"
        className={cn(
          'mt-3 flex-col gap-4 rounded-card bg-surface p-4 lg:@4xl:mt-0 lg:@4xl:flex',
          open ? 'flex' : 'hidden',
        )}
      >
        <h2 className="hidden text-h4 text-fg lg:@4xl:block">Filters</h2>

        <FormField label="Category">
          <Select
            options={categories.map((c) => ({ value: c.code, label: c.name }))}
            placeholder="All categories"
            value={value.category ?? ''}
            onChange={(e) => update({ category: e.target.value || undefined })}
          />
        </FormField>

        <FormField label="District">
          <Select
            options={DISTRICTS}
            placeholder="All districts"
            value={value.district ?? ''}
            onChange={(e) => {
              const district = e.target.value
              update({ district: isDistrict(district) ? district : undefined })
            }}
          />
        </FormField>

        <FormField label="Min budget (LKR)" error={priceError(minPrice)}>
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="No minimum"
            value={minPrice ?? ''}
            onChange={(e) => update({ minPrice: toNumber(e.target.value) })}
          />
        </FormField>

        <FormField label="Max budget (LKR)" error={priceError(maxPrice) ?? rangeError}>
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="No maximum"
            value={maxPrice ?? ''}
            onChange={(e) => update({ maxPrice: toNumber(e.target.value) })}
          />
        </FormField>

        <FormField label="Wedding date" hint="Availability checking comes later.">
          <Input
            type="date"
            min={today}
            value={value.date ?? ''}
            onChange={(e) => update({ date: e.target.value || undefined })}
          />
        </FormField>

        <Button variant="outline" leftIcon={<RotateCcw />} onClick={onReset}>
          Reset filters
        </Button>
      </section>
    </div>
  )
}
