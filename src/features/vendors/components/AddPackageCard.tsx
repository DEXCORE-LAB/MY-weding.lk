import { Link } from 'react-router'
import { Plus } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'

// Last tile in the grid, in every filter. At the limit it stays: private packages don't count
export default function AddPackageCard({ atLimit }: { atLimit: boolean }) {
  return (
    <Link
      to={ROUTES.VENDOR_PACKAGES_NEW}
      className="flex h-full min-h-48 flex-col items-center justify-center gap-3 rounded-card-sm border-2 border-dashed border-line-default bg-surface p-5 text-center transition hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-pill bg-soft text-fg"
      >
        <Plus className="size-6" />
      </span>
      <span className="text-h4 text-fg">Add a New Package</span>
      <span className="text-small text-fg-secondary">
        {atLimit
          ? `You've used your ${PUBLIC_PACKAGE_LIMIT} public packages. You can still add a private one.`
          : 'Public or private. It starts as a draft.'}
      </span>
    </Link>
  )
}
