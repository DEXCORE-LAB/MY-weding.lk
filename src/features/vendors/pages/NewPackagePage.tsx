import { ArrowLeft, CircleSlash, PackageX, ShieldAlert } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import PackageForm from '../components/PackageForm'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { PUBLIC_PACKAGE_LIMIT } from '../constants/packageLimits'
import { packageKeys } from '../hooks/packageKeys'
import { useBookingCouples } from '../hooks/useBookingCouples'
import { useCategories } from '../hooks/useCategories'
import { useCreatePackage } from '../hooks/useCreatePackage'
import { useOwnPackages } from '../hooks/useOwnPackages'
import { useVendorMe } from '../hooks/useVendorMe'
import {
  emptyPackageForm,
  toPackageFields,
  type PackageFormInput,
  type PackageFormValues,
} from '../schemas/packageSchema'
import type { PackageCreateRequest } from '../types/package'
import { countUsedPackages } from '../utils/countUsedPackages'
import { packageToForm } from '../utils/packageToForm'
import { parseVendorId } from '../utils/parseVendorId'

const backLinkClasses =
  'inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

function toCreateRequest(values: PackageFormValues): PackageCreateRequest {
  const fields = toPackageFields(values)
  return values.visibility === 'PRIVATE' && values.coupleUserId !== null
    ? { ...fields, visibility: 'PRIVATE', coupleUserId: values.coupleUserId }
    : { ...fields, visibility: 'PUBLIC' }
}

// /vendor/packages/new (SMW-110). Public, or private for a couple who sent a booking
// request (SMW-134). ?copy=<id> fills the form from that package as a private copy.
// A new package is always a DRAFT
export default function NewPackagePage() {
  const me = useVendorMe()
  const categories = useCategories()
  const packages = useOwnPackages()
  const couples = useBookingCouples()
  const createPackage = useCreatePackage()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()

  const notApproved = [me.error, packages.error, couples.error].some(
    (error) => getErrorCode(error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED,
  )
  const used = packages.data ? countUsedPackages(packages.data) : null
  const publicAllowed = used !== null && used < PUBLIC_PACKAGE_LIMIT
  // A gone account can't get a package (the backend says "Unknown couple")
  const pickableCouples = couples.data?.filter((couple) => couple.coupleNames !== null) ?? []
  // Inactive categories aren't listed in /categories, so this can be undefined
  const category = categories.data?.find((c) => c.code === me.data?.category.code)
  // A copy only fills in the form; nothing links the two packages (SMW-134)
  const copyId = parseVendorId(searchParams.get('copy') ?? undefined)
  const copySource =
    copyId === undefined ? undefined : packages.data?.find((p) => p.id === copyId)

  const retry = () => {
    if (me.isError) void me.refetch()
    if (categories.isError) void categories.refetch()
    if (packages.isError) void packages.refetch()
    if (couples.isError) void couples.refetch()
  }

  const save = async (values: PackageFormValues) => {
    const saved = await createPackage.mutateAsync(toCreateRequest(values))
    notify.success(`"${saved.name}" saved as a draft. Publish it when you're ready.`)
    navigate(ROUTES.VENDOR_PACKAGES)
  }

  const saveError = (error: unknown) => {
    const code = getErrorCode(error)
    if (code === PACKAGE_ERROR_CODES.PACKAGE_LIMIT_REACHED) {
      // Another tab used the last place; reloading takes "Public" out of the choices
      void queryClient.invalidateQueries({ queryKey: packageKeys.own() })
      return `You've used all ${PUBLIC_PACKAGE_LIMIT} public packages. Make it private, or delete a public package first.`
    }
    if (code === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) {
      return "Your vendor account isn't approved right now, so you can't add packages."
    }
    // fieldErrors (e.g. coupleUserId "Unknown couple") go under their field
    return false
  }

  let content
  let copyNote: string | null = null
  if (notApproved) {
    content = (
      <EmptyState
        icon={ShieldAlert}
        title="Your vendor account isn't approved right now"
        description="You can't add packages until it is. Contact us if you think this is a mistake."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (me.isPending || categories.isPending || packages.isPending || couples.isPending) {
    content = <Loader centered label="Loading the package form" />
  } else if (!me.data || !categories.data || !packages.data || !couples.data) {
    content = (
      <ErrorState
        title="Couldn't load the package form"
        error={me.error ?? categories.error ?? packages.error ?? couples.error}
        onRetry={retry}
        isRetrying={
          me.isFetching || categories.isFetching || packages.isFetching || couples.isFetching
        }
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
  } else if (!publicAllowed && pickableCouples.length === 0) {
    content = (
      <EmptyState
        icon={PackageX}
        title={`You've used all ${PUBLIC_PACKAGE_LIMIT} public packages`}
        description="Delete one to add another. Once a couple sends you a booking request, you can also make a private package for them."
        actionSlot={<ButtonLink to={ROUTES.VENDOR_PACKAGES}>Back to packages</ButtonLink>}
      />
    )
  } else {
    const privateAllowed = pickableCouples.length > 0
    let defaultValues: PackageFormInput
    if (copySource) {
      defaultValues = {
        ...packageToForm(copySource, category.attributes),
        visibility: privateAllowed ? 'PRIVATE' : 'PUBLIC',
        coupleUserId: '',
      }
      copyNote = privateAllowed
        ? `This form is filled in from "${copySource.name}". Choose the couple, change what you need and save.`
        : `This form is filled in from "${copySource.name}". No couple has sent you a booking request yet, so it can only be public.`
    } else {
      defaultValues = {
        ...emptyPackageForm(category.attributes),
        visibility: publicAllowed ? 'PUBLIC' : 'PRIVATE',
      }
      if (copyId !== undefined) copyNote = "The package to copy wasn't found, so the form is empty."
    }
    content = (
      <div className="flex flex-col gap-4">
        {copyNote && <FormAlert variant="info">{copyNote}</FormAlert>}
        <PackageForm
          // A fresh form for another copy
          key={copySource?.id ?? 'new'}
          categoryName={category.name}
          fields={category.attributes}
          defaultValues={defaultValues}
          submitLabel="Save as draft"
          audience={{ couples: pickableCouples, publicAllowed }}
          onSave={save}
          onSaveError={saveError}
        />
      </div>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <Link to={ROUTES.VENDOR_PACKAGES} className={backLinkClasses}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to packages
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">
          {copySource && pickableCouples.length > 0 ? 'New private copy' : 'New package'}
        </h1>
        <p className="text-body text-fg-secondary">
          It&apos;s saved as a draft. Couples only see it after you publish it.
        </p>
        {used !== null && !notApproved && (
          <p className="text-body text-fg-secondary">
            {used} of {PUBLIC_PACKAGE_LIMIT} public packages used. Private ones don&apos;t count.
          </p>
        )}
      </header>
      {content}
    </PageContainer>
  )
}
