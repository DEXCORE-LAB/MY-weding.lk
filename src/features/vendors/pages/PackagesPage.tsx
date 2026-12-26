import { useCallback, useEffect, useRef } from 'react'
import { Package, Plus, ShieldAlert } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { ROUTES } from '../../../constants/routes'
import { getErrorCode } from '../../../utils/getErrorCode'
import OwnPackageCard from '../components/OwnPackageCard'
import OwnPackagesSkeleton from '../components/OwnPackagesSkeleton'
import { packageGridClasses } from '../components/packageGridClasses'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { useOwnPackages } from '../hooks/useOwnPackages'
import { countUsedPackages } from '../utils/countUsedPackages'

// /vendor/packages (SMW-110)
export default function PackagesPage() {
  const packages = useOwnPackages()
  const { data } = packages
  const notApproved = getErrorCode(packages.error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED
  const used = data ? countUsedPackages(data) : 0
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Set when a card or its Delete button is about to go; focus the heading once it has
  const focusAfterUpdate = useRef(false)

  const onListChange = useCallback(() => {
    focusAfterUpdate.current = true
  }, [])

  // An effect runs after the dialog gives the focus back, so the heading wins
  useEffect(() => {
    if (!focusAfterUpdate.current) return
    focusAfterUpdate.current = false
    headingRef.current?.focus({ preventScroll: true })
  }, [data])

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
      <section aria-labelledby="own-packages-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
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
              {used >= PUBLIC_PACKAGE_LIMIT && ' Delete one to add another public package.'}
            </p>
          </div>
          {/* Also at the limit: private packages are still possible (SMW-134) */}
          <ButtonLink to={ROUTES.VENDOR_PACKAGES_NEW} leftIcon={<Plus />}>
            New package
          </ButtonLink>
        </div>

        {packages.isError && (
          <FormAlert>Couldn&apos;t update your packages, so this list may be old.</FormAlert>
        )}

        {data.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No packages yet"
            description="Your packages will show up here."
            titleAs="h3"
          />
        ) : (
          <ul className={packageGridClasses}>
            {data.map((ownPackage) => (
              <li key={ownPackage.id}>
                <OwnPackageCard ownPackage={ownPackage} onListChange={onListChange} />
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">Packages</h1>
        <p className="text-body text-fg-secondary">
          Couples only see your published packages.
        </p>
      </header>
      {content}
    </PageContainer>
  )
}
