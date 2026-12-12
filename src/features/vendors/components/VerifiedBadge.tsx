import { BadgeCheck } from 'lucide-react'
import type { VendorDetail, VendorSummary } from '../types/vendor'
import { isVerified } from '../utils/vendorTrust'

type VerifiedBadgeProps = {
  vendor: Pick<VendorSummary | VendorDetail, 'verifiedDocument'>
}

// Renders nothing unless the vendor's business document was approved.
// text-fg because green text on success-bg is too low contrast
export default function VerifiedBadge({ vendor }: VerifiedBadgeProps) {
  if (!isVerified(vendor)) return null

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-success-bg px-2 py-0.5 text-small font-medium text-fg">
      <BadgeCheck className="size-3 shrink-0 text-success" aria-hidden="true" />
      Verified
    </span>
  )
}
