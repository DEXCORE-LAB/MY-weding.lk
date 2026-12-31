import { useState } from 'react'
import { Eye, ShieldAlert } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import PromoBanner from '../../../components/ui/PromoBanner'
import Skeleton from '../../../components/ui/Skeleton'
import { ROUTES } from '../../../constants/routes'
import { getErrorCode } from '../../../utils/getErrorCode'
import BusinessDetailsCard from '../components/BusinessDetailsCard'
import BusinessProfileForm from '../components/BusinessProfileForm'
import PortfolioManagerCard from '../components/PortfolioManagerCard'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { useVendorMe } from '../hooks/useVendorMe'
import { isVerified } from '../utils/vendorTrust'

function ProfileSkeleton() {
  return (
    <div>
      <Loader label="Loading your business profile" className="sr-only" />
      <div className="flex flex-col gap-8" aria-hidden="true">
        {[0, 1].map((card) => (
          <div
            key={card}
            className="grid gap-5 rounded-card border border-line-subtle bg-surface p-4 sm:p-6 lg:grid-cols-2"
          >
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-32 rounded-pill" />
                <Skeleton className="h-9 w-full rounded-input" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// /vendor/profile (SMW-121): read-only business details + the 7 fields a vendor can edit
export default function BusinessProfilePage() {
  const me = useVendorMe({ fresh: true })
  const [openedAt] = useState(() => Date.now())
  // An older cached profile could overwrite newer data on save, so wait for a fresh load
  const isFresh = me.dataUpdatedAt >= openedAt
  const notApproved = getErrorCode(me.error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED

  let content
  if (notApproved) {
    content = (
      <EmptyState
        icon={ShieldAlert}
        title="Your vendor account isn't approved right now"
        description="You can't change your business profile until it is. Contact us if you think this is a mistake."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (me.data && isFresh) {
    content = (
      <>
        <BusinessDetailsCard me={me.data} />
        <BusinessProfileForm me={me.data} />
        <PortfolioManagerCard vendorId={me.data.id} />
      </>
    )
  } else if (me.isError) {
    // No empty form here (LP): saving it would clear the saved profile
    content = (
      <ErrorState
        title="Couldn't load your business profile"
        error={me.error}
        onRetry={me.refetch}
        isRetrying={me.isFetching}
      />
    )
  } else {
    content = <ProfileSkeleton />
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>Business profile – Start My Wedding</title>

      {/* SMW-150: badge only with verifiedDocument (SMW-98 rule). Without /vendor/me just the title */}
      <PromoBanner
        titleAs="h1"
        eyebrow={me.data && isVerified(me.data) ? 'Verified vendor' : undefined}
        title="Business profile"
        description="What couples see about your business on your public profile."
        actionSlot={
          me.data && (
            <ButtonLink
              to={ROUTES.vendorDetail(me.data.id)}
              variant="secondary"
              leftIcon={<Eye aria-hidden="true" />}
            >
              View public profile
            </ButtonLink>
          )
        }
      />

      {content}
    </PageContainer>
  )
}
