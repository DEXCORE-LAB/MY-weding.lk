import { Link, useLocation, useParams } from 'react-router'
import { ArrowLeft, MapPin, Store } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { districtLabel } from '../../../constants/districts'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { cn } from '../../../utils/cn'
import { formatPrice } from '../../../utils/formatPrice'
import { getErrorStatus } from '../../../utils/getErrorStatus'
// Booking button (SMW-135, agreed with LP)
import CoupleRequestBookingButton from '../../bookings/components/CoupleRequestBookingButton'
import AddToCompareButton from '../components/AddToCompareButton'
import CompareBar from '../components/CompareBar'
import PackageCard from '../components/PackageCard'
import PortfolioSection from '../components/PortfolioSection'
import VendorContactList from '../components/VendorContactList'
import VendorLocation from '../components/VendorLocation'
import VendorProfileSkeleton from '../components/VendorProfileSkeleton'
import VendorRating from '../components/VendorRating'
import VerifiedBadge from '../components/VerifiedBadge'
import { useVendor } from '../hooks/useVendor'
import type { VendorDetail } from '../types/vendor'
import { getDirectorySearch } from '../utils/directoryLinkState'
import { parseVendorId } from '../utils/parseVendorId'

const backLinkClasses = cn(
  'inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary',
)

const cardClasses = 'rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5'

function VendorProfile({ vendor }: { vendor: VendorDetail }) {
  const { businessName, category, district, startingPrice } = vendor

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 text-fg sm:text-h1">{businessName}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body text-fg-secondary">
          <span className="font-medium">{category.name}</span>
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {districtLabel(district)}
          </span>
          <VerifiedBadge vendor={vendor} />
          <VendorRating vendor={vendor} size="md" />
        </div>
        {startingPrice !== null ? (
          <p className="text-h4 text-fg">From {formatPrice(startingPrice)}</p>
        ) : (
          <p className="text-h4 text-fg-brand">Price on request</p>
        )}
      </header>

      <div className="grid gap-8 lg:@4xl:grid-cols-3 lg:@4xl:items-start">
        <div className="flex min-w-0 flex-col gap-8 lg:@4xl:col-span-2">
          <section aria-labelledby="vendor-about-heading" className="flex flex-col gap-3">
            <h2 id="vendor-about-heading" className="text-h3 text-fg">
              About
            </h2>
            <div className={cardClasses}>
              <p className="text-body whitespace-pre-line text-fg">
                {vendor.description ?? "This vendor hasn't added a description yet."}
              </p>
            </div>
          </section>

          <section aria-labelledby="vendor-packages-heading" className="flex flex-col gap-3">
            <h2 id="vendor-packages-heading" className="text-h3 text-fg">
              Packages
            </h2>
            {vendor.packages.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {vendor.packages.map((vendorPackage) => (
                  <li key={vendorPackage.id}>
                    <PackageCard
                      vendorPackage={vendorPackage}
                      footer={
                        <div className="flex flex-wrap gap-3">
                          <CoupleRequestBookingButton
                            bookablePackage={{
                              id: vendorPackage.id,
                              name: vendorPackage.name,
                              price: vendorPackage.price,
                              vendorName: businessName,
                              category,
                            }}
                          />
                          <AddToCompareButton
                            packageId={vendorPackage.id}
                            packageName={vendorPackage.name}
                            categoryCode={category.code}
                          />
                        </div>
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={cn(cardClasses, 'text-body text-fg-secondary')}>
                No packages published yet.
              </p>
            )}
          </section>

          <PortfolioSection vendorId={vendor.id} />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="vendor-contact-heading" className={cardClasses}>
            <h2 id="vendor-contact-heading" className="mb-3 text-h4 text-fg">
              Contact
            </h2>
            <VendorContactList vendor={vendor} />
          </section>

          <section aria-labelledby="vendor-location-heading" className={cardClasses}>
            <h2 id="vendor-location-heading" className="mb-3 text-h4 text-fg">
              Location
            </h2>
            <VendorLocation vendor={vendor} />
          </section>
        </div>
      </div>
    </div>
  )
}

// Shown at /vendors/:id and /couple/vendors/:id
export default function VendorProfilePage() {
  const { id } = useParams()
  const vendorId = parseVendorId(id)
  const links = useAreaRoutes()
  const vendor = useVendor(vendorId)
  // Filters from the directory when we came from a card, else the plain directory
  const directorySearch = getDirectorySearch(useLocation().state)
  const backTo = { pathname: links.vendors, search: directorySearch }

  let content
  // A bad id never reaches the API; a 404 means unknown, pending or suspended
  if (vendorId === undefined || getErrorStatus(vendor.error) === 404) {
    content = (
      <>
        <h1 className="sr-only">Vendor profile</h1>
        <EmptyState
          icon={Store}
          title="Vendor not found"
          description="This vendor doesn't exist or isn't available right now."
          actionSlot={<ButtonLink to={links.vendors}>Browse vendors</ButtonLink>}
        />
      </>
    )
  } else if (vendor.isPending) {
    content = <VendorProfileSkeleton />
  } else if (vendor.isError) {
    content = (
      <>
        <h1 className="sr-only">Vendor profile</h1>
        <ErrorState
          title="Couldn't load this vendor"
          error={vendor.error}
          onRetry={vendor.refetch}
          isRetrying={vendor.isFetching}
        />
      </>
    )
  } else {
    content = <VendorProfile vendor={vendor.data} />
  }

  return (
    <PageContainer className="@container flex flex-col gap-6 py-8 sm:py-10">
      <Link to={backTo} className={backLinkClasses}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to vendors
      </Link>
      {content}
      <CompareBar />
    </PageContainer>
  )
}
