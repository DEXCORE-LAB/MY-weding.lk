import { useMemo } from 'react'
import { CalendarCheck, Eye, Package } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import PromoBanner from '../../../components/ui/PromoBanner'
import { districtLabel } from '../../../constants/districts'
import { ROUTES } from '../../../constants/routes'
// LP OK (SMW-149): reuse the bookings tab badge query, don't copy it
import { useVendorBookingCount } from '../../bookings/hooks/useVendorBookingCount'
import OverviewCard from '../components/OverviewCard'
import { useOwnPackages } from '../hooks/useOwnPackages'
import { useVendorMe } from '../hooks/useVendorMe'
import { getPackageStats } from '../utils/packageStats'

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// /vendor: real numbers only, counted like the packages page (SMW-149)
export default function VendorOverviewPage() {
  const packages = useOwnPackages()
  const pending = useVendorBookingCount(true)
  const me = useVendorMe()
  const vendor = me.data
  const stats = useMemo(() => (packages.data ? getPackageStats(packages.data) : undefined), [packages.data])

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      {/* Plain "Overview" while /vendor/me loads or if it fails (LP) */}
      <PromoBanner
        titleAs="h1"
        eyebrow={vendor && `${vendor.category.name} · ${districtLabel(vendor.district)}`}
        title={vendor ? `Welcome back, ${vendor.businessName}` : 'Overview'}
        description="Your packages and new booking requests at a glance."
        actionSlot={
          vendor && (
            <ButtonLink
              to={ROUTES.vendorDetail(vendor.id)}
              variant="secondary"
              leftIcon={<Eye aria-hidden="true" />}
            >
              View public profile
            </ButtonLink>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <OverviewCard
          icon={Package}
          title="Active packages"
          value={stats?.active}
          note={stats && `${plural(stats.draft, 'draft package')}. Couples only see active ones.`}
          link={{ label: 'View packages', to: ROUTES.VENDOR_PACKAGES }}
          error={
            !packages.data && packages.isError
              ? { onRetry: () => void packages.refetch(), isRetrying: packages.isFetching }
              : undefined
          }
        />
        <OverviewCard
          icon={CalendarCheck}
          title="Pending booking requests"
          value={pending.data}
          note={
            pending.data !== undefined &&
            (pending.data === 0 ? 'Nothing waiting for you.' : 'Waiting for you to accept or reject.')
          }
          link={{ label: 'View requests', to: ROUTES.VENDOR_BOOKINGS }}
          error={
            pending.data === undefined && pending.isError
              ? { onRetry: () => void pending.refetch(), isRetrying: pending.isFetching }
              : undefined
          }
        />
      </div>
    </PageContainer>
  )
}
