import { cn } from '../../../utils/cn'

type AuthStepLabelProps = {
  current: number
  total: number
  // e.g. "Account details"
  label: string
}

// "Step 1 of 2 · Account details" + a small segment bar, for AuthCard's eyebrow (SMW-95)
export default function AuthStepLabel({ current, total, label }: AuthStepLabelProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label text-fg-brand uppercase">
        Step {current} of {total}
        {/* The dot is only visual; screen readers get a comma pause instead */}
        <span aria-hidden="true"> · </span>
        <span className="sr-only">, </span>
        {label}
      </p>
      {/* Decorative: the text above already says where they are */}
      <div aria-hidden="true" className="flex w-20 gap-1">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn('h-1 flex-1 rounded-pill', index < current ? 'bg-secondary' : 'bg-soft')}
          />
        ))}
      </div>
    </div>
  )
}
