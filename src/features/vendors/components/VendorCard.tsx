import { Link, useLocation } from 'react-router'
import { Image, MapPin, Star } from 'lucide-react'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { districtLabel } from '../../../constants/districts'
import { formatPrice } from '../../../utils/formatPrice'
import type { VendorSummary } from '../types/vendor'
import { directoryLinkState } from '../utils/directoryLinkState'

type VendorCardProps = {
  vendor: VendorSummary
}

export default function VendorCard({ vendor }: VendorCardProps) {
  const links = useAreaRoutes()
  const { search } = useLocation()
  const { businessName, category, district, shortDescription, startingPrice } = vendor
  const { coverImageUrl, averageRating, reviewCount } = vendor

  return (
    <Link
      to={links.vendorDetail(vendor.id)}
      // The directory's current filters and page, for the profile's back link
      state={directoryLinkState(search)}
      className="flex h-full flex-col overflow-hidden rounded-card-sm border border-line-subtle bg-surface transition hover:border-line-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <div className="aspect-video bg-subtle">
        {coverImageUrl ? (
          // Decorative: the name is already the link text
          <img src={coverImageUrl} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Image className="size-6 text-fg-tertiary" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 text-body font-semibold text-fg">{businessName}</h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-small text-fg-secondary">
          <span className="font-medium">{category.name}</span>
          <span className="flex items-center gap-1">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            {districtLabel(district)}
          </span>
        </div>
        {shortDescription && (
          <p className="line-clamp-2 text-small text-fg-secondary">{shortDescription}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 pt-1">
          {startingPrice !== null ? (
            <p className="text-body font-semibold text-fg">From {formatPrice(startingPrice)}</p>
          ) : (
            <p className="text-body font-semibold text-fg-secondary">Price on request</p>
          )}
          {averageRating !== null && (
            <p className="flex items-center gap-1 text-small text-fg-secondary">
              <Star className="size-3 fill-fg-accent text-fg-accent" aria-hidden="true" />
              <span className="sr-only">Rated</span>
              <span className="font-semibold text-fg">{averageRating.toFixed(1)}</span>
              <span className="sr-only">out of 5,</span>
              <span>
                ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
