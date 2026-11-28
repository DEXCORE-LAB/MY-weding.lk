import { useId } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Heart, Store, type LucideIcon } from 'lucide-react'
import FormError from '../../../components/form/FormError'
import type { AccountType } from '../schemas/registerSchema'

type AccountTypePickerProps = {
  // register('accountType'), spread on every radio
  registration: UseFormRegisterReturn
  error?: string
}

const OPTIONS: { value: AccountType; title: string; description: string; icon: LucideIcon }[] = [
  {
    value: 'COUPLE',
    title: "I'm planning a wedding",
    description: 'Find vendors and plan your tasks, budget and guests.',
    icon: Heart,
  },
  {
    value: 'VENDOR',
    title: "I'm a vendor",
    description: 'List your business and get bookings from couples.',
    icon: Store,
  },
]

// Real radios in a fieldset, so arrow keys and screen readers work as usual
export default function AccountTypePicker({ registration, error }: AccountTypePickerProps) {
  const errorId = useId()

  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-body font-semibold text-fg">Account type</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ value, title, description, icon: Icon }) => (
          <label
            key={value}
            className="flex cursor-pointer items-start gap-3 rounded-card-sm border-2 border-line-default bg-surface p-4 transition hover:bg-subtle has-checked:border-line-strong has-checked:bg-subtle has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-secondary"
          >
            <input
              type="radio"
              value={value}
              aria-invalid={error ? true : undefined}
              {...registration}
              // Focus ring is drawn on the whole card instead
              className="mt-0.5 size-4 shrink-0 accent-secondary outline-none"
            />
            <span className="flex flex-col gap-1">
              <span className="flex items-center gap-2 text-body font-semibold text-fg">
                <Icon className="size-4 shrink-0 text-fg-secondary" aria-hidden="true" />
                {title}
              </span>
              <span className="text-small text-fg-secondary">{description}</span>
            </span>
          </label>
        ))}
      </div>
      <FormError id={errorId}>{error}</FormError>
    </fieldset>
  )
}
