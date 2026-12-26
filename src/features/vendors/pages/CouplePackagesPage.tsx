import { Gift } from 'lucide-react'
import { Link } from 'react-router'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { ROUTES } from '../../../constants/routes'
// Navodya's booking button, used as it is (SMW-134, agreed with LP)
import CoupleRequestBookingButton from '../../bookings/components/CoupleRequestBookingButton'
import AddToCompareButton from '../components/AddToCompareButton'
import CompareBar from '../components/CompareBar'
import OwnPackagesSkeleton from '../components/OwnPackagesSkeleton'
import PackageCard from '../components/PackageCard'
import { packageGridClasses } from '../components/packageGridClasses'
import { useCategories } from '../hooks/useCategories'
import { useCouplePackages } from '../hooks/useCouplePackages'

const linkClasses =
  'self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// /couple/packages (SMW-110; booking from here, SMW-134)
export default function CouplePackagesPage() {
  const packages = useCouplePackages()
  const categories = useCategories()
  const { data } = packages

  // No name when categories fail: better nothing than a raw code
  const categoryFor = (code: string) => categories.data?.find((c) => c.code === code)

  let content
  if (packages.isPending) {
    content = <OwnPackagesSkeleton label="Loading your private packages" />
  } else if (!data) {
    content = (
      <ErrorState
        title="Couldn't load your private packages"
        error={packages.error}
        onRetry={packages.refetch}
        isRetrying={packages.isFetching}
      />
    )
  } else if (data.length === 0) {
    content = (
      <EmptyState
        icon={Gift}
        title="No private packages yet"
        description="When a vendor makes a package just for you, it shows up here."
        actionSlot={<ButtonLink to={ROUTES.COUPLE_VENDORS}>Browse vendors</ButtonLink>}
      />
    )
  } else {
    content = (
      <div className="flex flex-col gap-4">
        {packages.isError && (
          <FormAlert>Couldn&apos;t update your packages, so this list may be old.</FormAlert>
        )}
        <ul className={packageGridClasses}>
          {data.map((listing) => {
            const category = categoryFor(listing.categoryCode)
            return (
              <li key={listing.id}>
                <PackageCard
                  vendorPackage={listing}
                  badges={
                    <p className="text-small text-fg-secondary">
                      <span className="font-medium text-fg">{listing.vendorBusinessName}</span>
                      {category && ` · ${category.name}`}
                    </p>
                  }
                  footer={
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {/* The modal needs the category; without it the button waits */}
                      {category && (
                        <CoupleRequestBookingButton
                          bookablePackage={{
                            id: listing.id,
                            name: listing.name,
                            price: listing.price,
                            vendorName: listing.vendorBusinessName,
                            category: { id: category.id, name: category.name },
                          }}
                        />
                      )}
                      <AddToCompareButton
                        packageId={listing.id}
                        packageName={listing.name}
                        categoryCode={listing.categoryCode}
                      />
                      <Link
                        to={ROUTES.coupleVendorDetail(listing.vendorId)}
                        className={linkClasses}
                      >
                        View vendor
                        <span className="sr-only"> {listing.vendorBusinessName}</span>
                      </Link>
                    </div>
                  }
                />
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">Your private packages</h1>
        <p className="text-body text-fg-secondary">
          Vendors made these packages just for you. Only you can see them.
        </p>
      </header>
      {content}
      <CompareBar />
    </PageContainer>
  )
}
