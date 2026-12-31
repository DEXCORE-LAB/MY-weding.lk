import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { Eye, ShieldAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import PromoBanner from '../../../components/ui/PromoBanner'
import { ROUTES } from '../../../constants/routes'
import { getErrorCode } from '../../../utils/getErrorCode'
import AddPackageCard from '../components/AddPackageCard'
import OwnPackageCard from '../components/OwnPackageCard'
import OwnPackagesSkeleton from '../components/OwnPackagesSkeleton'
import PackageFilterChips from '../components/PackageFilterChips'
import PackageStatCards from '../components/PackageStatCards'
import { packageGridClasses } from '../components/packageGridClasses'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { useOwnPackages } from '../hooks/useOwnPackages'
import { useVendorMe } from '../hooks/useVendorMe'
import { countUsedPackages } from '../utils/countUsedPackages'
import {
  filterPackages,
  getPackageStats,
  isPackageFilter,
  type PackageFilter,
} from '../utils/packageStats'

const EMPTY_FILTER_TEXT: Record<Exclude<PackageFilter, 'all'>, string> = {
  active: 'No active packages.',
  draft: 'No draft packages.',
  private: 'No private packages.',
}

// /vendor/packages (SMW-110, Figma look SMW-148)
export default function PackagesPage() {
  const packages = useOwnPackages()
  const me = useVendorMe()
  const { data } = packages
  const notApproved = getErrorCode(packages.error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED
  const used = data ? countUsedPackages(data) : 0
  const atLimit = used >= PUBLIC_PACKAGE_LIMIT

  // ?filter= (all when missing or unknown)
  const [searchParams, setSearchParams] = useSearchParams()
  const rawFilter = searchParams.get('filter')
  const filter: PackageFilter = isPackageFilter(rawFilter) ? rawFilter : 'all'

  const stats = useMemo(() => getPackageStats(data ?? []), [data])
  const visible = useMemo(() => filterPackages(data ?? [], filter), [data, filter])

  const headingRef = useRef<HTMLHeadingElement>(null)
  // Set when a card or its Delete button is about to go; focus the heading once it has
  const focusAfterUpdate = useRef(false)
  // The card that last had the focus: Publish/Unpublish can move it out of the filter
  const focusedPackageId = useRef<number | null>(null)

  const onListChange = useCallback(() => {
    focusAfterUpdate.current = true
  }, [])

  const changeFilter = (next: PackageFilter) => {
    focusedPackageId.current = null
    setSearchParams(
      (params) => {
        if (next === 'all') params.delete('filter')
        else params.set('filter', next)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
  }

  // An effect runs after the dialog gives the focus back, so the heading wins
  useEffect(() => {
    const focusedId = focusedPackageId.current
    const leftFilter = focusedId !== null && !visible.some((p) => p.id === focusedId)
    if (!focusAfterUpdate.current && !leftFilter) return
    focusAfterUpdate.current = false
    focusedPackageId.current = null
    headingRef.current?.focus({ preventScroll: true })
  }, [visible])

  let content
  // First: it also wins over an older list still in the cache
  if (notApproved) {
    content = (
      <EmptyState
        icon={ShieldAlert}
        title="Your vendor account isn't approved right now"
        description="You can't manage packages until it is. Contact us if you think this is a mistake."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (packages.isPending) {
    content = <OwnPackagesSkeleton />
  } else if (!data) {
    content = (
      <ErrorState
        title="Couldn't load your packages"
        error={packages.error}
        onRetry={packages.refetch}
        isRetrying={packages.isFetching}
      />
    )
  } else {
    content = (
      <>
        <PackageStatCards stats={stats} />

        <section aria-labelledby="own-packages-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="own-packages-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-h3 text-fg outline-none"
            >
              Your packages
            </h2>
            <p className="text-body text-fg-secondary">
              {used} of {PUBLIC_PACKAGE_LIMIT} public packages used. Private ones don&apos;t count.
              {atLimit && ' Delete one to add another public package.'}
            </p>
          </div>

          <PackageFilterChips value={filter} stats={stats} onChange={changeFilter} />

          {packages.isError && (
            <FormAlert>Couldn&apos;t update your packages, so this list may be old.</FormAlert>
          )}

          {visible.length === 0 && filter !== 'all' && (
            <p className="text-body text-fg-secondary">{EMPTY_FILTER_TEXT[filter]}</p>
          )}

          {/* The Add card is always last, also when the list or the filter is empty */}
          <ul className={packageGridClasses}>
            {visible.map((ownPackage) => (
              <li
                key={ownPackage.id}
                onFocus={() => {
                  focusedPackageId.current = ownPackage.id
                }}
              >
                <OwnPackageCard ownPackage={ownPackage} onListChange={onListChange} />
              </li>
            ))}
            <li>
              <AddPackageCard atLimit={atLimit} />
            </li>
          </ul>
        </section>
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <PromoBanner
        titleAs="h1"
        title="Packages"
        description="Couples only see your published packages."
        actionSlot={
          // Hidden until we know the vendor's id, and when /vendor/me fails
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
