import { Copy, Lock, Pencil, UserRound, type LucideIcon } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { MONTHLY_EDIT_LIMIT } from '../constants/packageLimits'
import type { OwnPackage } from '../types/package'
import { packageCoupleText } from '../utils/coupleLabel'
import PackageActions from './PackageActions'
import PackageCard from './PackageCard'
import PackageStatusBadge from './PackageStatusBadge'

function InfoBadge({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-soft px-2.5 py-0.5 text-small font-medium text-fg">
      <Icon className="size-3.5 text-fg-brand" aria-hidden="true" />
      {label}
    </span>
  )
}

function editsText(left: number) {
  return left > 0
    ? `${left} of ${MONTHLY_EDIT_LIMIT} edits left this month`
    : 'No edits left this month'
}

type OwnPackageCardProps = {
  ownPackage: OwnPackage
  onListChange: () => void
}

// The public card plus what only the vendor sees
export default function OwnPackageCard({ ownPackage, onListChange }: OwnPackageCardProps) {
  const { id, name, status, visibility, coupleNames, locked, editsLeftThisMonth } = ownPackage
  // Private ones too (SMW-134). Locked = confirmed booking.
  // At 0 edits left the line above the buttons already says "No edits left this month"
  const canEdit = !locked && editsLeftThisMonth !== 0

  return (
    <PackageCard
      vendorPackage={ownPackage}
      badges={
        <>
          <PackageStatusBadge status={status} />
          {visibility === 'PRIVATE' && <InfoBadge icon={UserRound} label="Private" />}
          {locked && <InfoBadge icon={Lock} label="Locked" />}
        </>
      }
      footer={
        <div className="flex flex-col gap-3 border-t border-line-subtle pt-4">
          {visibility === 'PRIVATE' && (
            <p className="text-small text-fg-secondary">
              For: <span className="font-medium text-fg">{packageCoupleText(coupleNames)}</span>
            </p>
          )}
          {/* Null = edits don't count for this package */}
          {editsLeftThisMonth !== null && (
            <p className="text-small text-fg-secondary">{editsText(editsLeftThisMonth)}</p>
          )}
          <PackageActions
            ownPackage={ownPackage}
            onListChange={onListChange}
            editLink={
              canEdit && (
                <ButtonLink
                  to={ROUTES.vendorPackageEdit(id)}
                  variant="outline"
                  leftIcon={<Pencil />}
                >
                  Edit
                  <span className="sr-only"> &quot;{name}&quot;</span>
                </ButtonLink>
              )
            }
          />
          {/* Only fills in the new package form (SMW-134) */}
          {visibility === 'PUBLIC' && (
            <ButtonLink
              to={{ pathname: ROUTES.VENDOR_PACKAGES_NEW, search: `?copy=${id}` }}
              variant="outline"
              leftIcon={<Copy />}
              className="self-start"
            >
              Make a private copy
              <span className="sr-only"> of &quot;{name}&quot;</span>
            </ButtonLink>
          )}
        </div>
      }
    />
  )
}
