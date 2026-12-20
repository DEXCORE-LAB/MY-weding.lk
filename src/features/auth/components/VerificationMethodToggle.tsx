import { useId } from 'react'

export type VerificationMethod = 'EMAIL' | 'SMS'

const OPTIONS: { value: VerificationMethod; label: string }[] = [
  { value: 'EMAIL', label: 'Email' },
  { value: 'SMS', label: 'Mobile (SMS)' },
]

// SMS codes are a later ticket: the page shows this only when the flag is "true"
export const SMS_VERIFICATION_ENABLED = import.meta.env.VITE_SMS_VERIFICATION === 'true'

type VerificationMethodToggleProps = {
  value: VerificationMethod
  onChange: (value: VerificationMethod) => void
  className?: string
}

// SMW-94. Email / Mobile (SMS) pill switch. Real radio buttons (arrow keys, one tab stop),
// hidden visually; the labels draw the pills. White focus ring: purple vanishes on the track
export default function VerificationMethodToggle({
  value,
  onChange,
  className,
}: VerificationMethodToggleProps) {
  const name = useId()

  return (
    <fieldset className={className}>
      <legend className="sr-only">Get the code by</legend>
      <div className="grid grid-cols-2 gap-1 rounded-pill bg-primary p-1">
        {OPTIONS.map((option) => (
          <div key={option.value}>
            <input
              type="radio"
              id={`${name}-${option.value}`}
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <label
              htmlFor={`${name}-${option.value}`}
              className="flex h-8 cursor-pointer items-center justify-center rounded-pill px-4 text-button text-on-brand-soft transition-colors peer-checked:bg-surface peer-checked:text-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-on-brand motion-reduce:transition-none"
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </fieldset>
  )
}
