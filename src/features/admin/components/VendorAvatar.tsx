import { getInitials } from '../utils/getInitials'

// Decorative: the business name is always next to it
export default function VendorAvatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-button text-fg"
    >
      {getInitials(name)}
    </span>
  )
}
