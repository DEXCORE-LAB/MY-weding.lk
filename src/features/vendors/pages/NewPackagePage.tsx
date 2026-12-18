import { ArrowLeft, CircleSlash, PackageX, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import { getErrorCode } from '../../../utils/getErrorCode'
import NewPackageForm from '../components/NewPackageForm'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { useCategories } from '../hooks/useCategories'
import { useOwnPackages } from '../hooks/useOwnPackages'
import { useVendorMe } from '../hooks/useVendorMe'
import { countUsedPackages } from '../utils/countUsedPackages'

const backLinkClasses =
  'inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// /vendor/packages/new (SMW-110). Public packages only; a new one is a DRAFT
export default function NewPackagePage() {
  const me = useVendorMe()
  const categories = useCategories()
  const packages = useOwnPackages()

  const notApproved = [me.error, packages.error].some(
    (error) => getErrorCode(error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED,
  )
  const used = packages.data ? countUsedPackages(packages.data) : null
  // Inactive categories aren't listed in /categories, so this can be undefined
  const category = categories.data?.find((c) => c.code === me.data?.category.code)

  const retry = () => {
    if (me.isError) void me.refetch()
    if (categories.isError) void categories.refetch()
    if (packages.isError) void packages.refetch()
  }

  let content
  if (notApproved) {
    content = (
      <EmptyState
        icon={ShieldAlert}
        title="Your vendor account isn't approved right now"
        description="You can't add packages until it is. Contact us if you think this is a mistake."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (me.isPending || categories.isPending || packages.isPending) {
    content = <Loader centered label="Loading the package form" />
  } else if (!me.data || !categories.data || !packages.data) {
    content = (
      <ErrorState
        title="Couldn't load the package form"
        error={me.error ?? categories.error ?? packages.error}
        onRetry={retry}
        isRetrying={me.isFetching || categories.isFetching || packages.isFetching}
      />
    )
  } else if (!category) {
    // TODO(M2): flagged to LP; no endpoint gives an inactive category's fields
    content = (
      <EmptyState
        icon={CircleSlash}
        title="Your category isn't available right now"
        description="Contact us to add packages."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (used !== null && used >= PUBLIC_PACKAGE_LIMIT) {
    content = (
      <EmptyState
        icon={PackageX}
        title={`You've used all ${PUBLIC_PACKAGE_LIMIT} packages`}
        description="Delete one to add another."
        actionSlot={<ButtonLink to={ROUTES.VENDOR_PACKAGES}>Back to packages</ButtonLink>}
      />
    )
  } else {
    content = <NewPackageForm categoryName={category.name} fields={category.attributes} />
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <Link to={ROUTES.VENDOR_PACKAGES} className={backLinkClasses}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to packages
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">New package</h1>
        <p className="text-body text-fg-secondary">
          It&apos;s saved as a draft. Couples only see it after you publish it.
        </p>
        {used !== null && !notApproved && (
          <p className="text-body text-fg-secondary">
            {used} of {PUBLIC_PACKAGE_LIMIT} packages used.
          </p>
        )}
      </header>
      {content}
    </PageContainer>
  )
}
