import { Star } from 'lucide-react'
import type { VendorDetail, VendorSummary } from '../types/vendor'
import { cn } from '../../../utils/cn'
import { getRealRating } from '../utils/vendorTrust'

type VendorRatingProps = {
  vendor: Pick<VendorSummary | VendorDetail, 'averageRating' | 'reviewCount'>
  // sm for cards, md for the profile header
  size?: 'sm' | 'md'
}

// Renders nothing without real reviews: no empty stars, no "0 reviews"
export default function VendorRating({ vendor, size = 'sm' }: VendorRatingProps) {
  const rating = getRealRating(vendor)
  if (!rating) return null

  const { averageRating, reviewCount } = rating
  return (
    <span
      className={cn(
        'flex items-center gap-1 text-fg-secondary',
        size === 'sm' ? 'text-small' : 'text-body',
      )}
    >
      <Star
        className={cn('fill-fg-accent text-fg-accent', size === 'sm' ? 'size-3' : 'size-3.5')}
        aria-hidden="true"
      />
      <span className="sr-only">Rated</span>
      <span className="font-semibold text-fg">{averageRating.toFixed(1)}</span>
      <span className="sr-only">out of 5,</span>
      <span>
        ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
      </span>
    </span>
  )
}
