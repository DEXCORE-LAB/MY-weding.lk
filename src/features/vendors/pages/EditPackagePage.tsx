import { ArrowLeft, CalendarClock, CircleSlash, Lock, PackageX, ShieldAlert } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import PackageForm from '../components/PackageForm'
import { PACKAGE_ERROR_CODES } from '../constants/packageErrorCodes'
import { MONTHLY_EDIT_LIMIT } from '../constants/packageLimits'
import { packageKeys } from '../hooks/packageKeys'
import { useCategories } from '../hooks/useCategories'
import { useOwnPackage } from '../hooks/useOwnPackage'
import { useUpdatePackage } from '../hooks/useUpdatePackage'
import { useVendorMe } from '../hooks/useVendorMe'
import { toPackageFields, type PackageFormValues } from '../schemas/packageSchema'
import type { OwnPackage } from '../types/package'
import { packageCoupleText } from '../utils/coupleLabel'
import { nextEditDate } from '../utils/nextEditDate'
import { packageToForm } from '../utils/packageToForm'
import { parseVendorId } from '../utils/parseVendorId'

const backLinkClasses =
  'inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

const backToPackages = <ButtonLink to={ROUTES.VENDOR_PACKAGES}>Back to packages</ButtonLink>

function editsWord(count: number) {
  return `${count} ${count === 1 ? 'edit' : 'edits'}`
}

// What saving costs, from the backend's editsLeftThisMonth (null = edits don't count)
function editNote({ status, visibility, editsLeftThisMonth }: OwnPackage) {
  if (visibility === 'PRIVATE') {
    const when = 'Private packages can be edited any time.'
    return status === 'PUBLISHED' ? `${when} Changes show to the couple straight away.` : when
  }
  if (editsLeftThisMonth === null) return 'Drafts can be edited any time.'
  const cost =
    editsLeftThisMonth === 1
      ? 'Saving uses your last edit for this month.'
      : `Saving uses 1 of the ${editsWord(editsLeftThisMonth)} you have left this month.`
  return status === 'PUBLISHED' ? `${cost} Changes show to couples straight away.` : cost
}

// /vendor/packages/:id/edit (SMW-110; private packages too, SMW-134). Visibility and the
// couple stay as created, so they're shown, never sent
export default function EditPackagePage() {
  const { id: rawId } = useParams()
  // Same rule as a vendor id: a positive whole number, else "not found" without a request
  const id = parseVendorId(rawId)
  const ownPackage = useOwnPackage(id)
  const me = useVendorMe()
  const categories = useCategories()
  const updatePackage = useUpdatePackage()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const pkg = ownPackage.data
  const notApproved = [me.error, ownPackage.error].some(
    (error) => getErrorCode(error) === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED,
  )
  const notFound = id === undefined || getErrorStatus(ownPackage.error) === 404
  // Inactive categories aren't listed in /categories, so this can be undefined
  const category = categories.data?.find((c) => c.code === me.data?.category.code)

  const retry = () => {
    if (ownPackage.isError) void ownPackage.refetch()
    if (me.isError) void me.refetch()
    if (categories.isError) void categories.refetch()
  }

  const save = async (values: PackageFormValues) => {
    if (id === undefined) return
    const saved = await updatePackage.mutateAsync({ id, values: toPackageFields(values) })
    const left = saved.editsLeftThisMonth
    notify.success(
      left === null
        ? `"${saved.name}" saved.`
        : `"${saved.name}" saved. ${editsWord(left)} left this month.`,
    )
    navigate(ROUTES.VENDOR_PACKAGES)
  }

  const saveError = (error: unknown) => {
    const code = getErrorCode(error)
    if (code === PACKAGE_ERROR_CODES.PACKAGE_EDIT_LIMIT_REACHED) {
      // Used up in another tab; reloading shows the "no edits left" state
      notify.error(`You've used all ${MONTHLY_EDIT_LIMIT} edits for this package this month.`)
      void queryClient.invalidateQueries({ queryKey: packageKeys.own() })
      return true
    }
    if (code === PACKAGE_ERROR_CODES.PACKAGE_LOCKED) {
      notify.error(`"${pkg?.name}" now has a confirmed booking, so it can't be edited.`)
      void queryClient.invalidateQueries({ queryKey: packageKeys.own() })
      navigate(ROUTES.VENDOR_PACKAGES)
      return true
    }
    if (getErrorStatus(error) === 404) {
      notify.error('This package no longer exists.')
      void queryClient.invalidateQueries({ queryKey: packageKeys.own() })
      navigate(ROUTES.VENDOR_PACKAGES)
      return true
    }
    if (code === PACKAGE_ERROR_CODES.VENDOR_NOT_APPROVED) {
      return "Your vendor account isn't approved right now, so you can't change packages."
    }
    return false
  }

  let content
  if (notFound) {
    content = (
      <EmptyState
        icon={PackageX}
        title="Package not found"
        description="It may have been deleted."
        actionSlot={backToPackages}
      />
    )
  } else if (notApproved) {
    content = (
      <EmptyState
        icon={ShieldAlert}
        title="Your vendor account isn't approved right now"
        description="You can't change packages until it is. Contact us if you think this is a mistake."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (ownPackage.isPending || me.isPending || categories.isPending) {
    content = <Loader centered label="Loading the package" />
  } else if (!pkg || !me.data || !categories.data) {
    content = (
      <ErrorState
        title="Couldn't load the package"
        error={ownPackage.error ?? me.error ?? categories.error}
        onRetry={retry}
        isRetrying={ownPackage.isFetching || me.isFetching || categories.isFetching}
      />
    )
  } else if (pkg.locked) {
    content = (
      <EmptyState
        icon={Lock}
        title="This package can't be edited"
        description="It has a confirmed booking."
        actionSlot={backToPackages}
      />
    )
  } else if (!category) {
    // TODO(M2): flagged to LP; no endpoint gives an inactive category's fields
    content = (
      <EmptyState
        icon={CircleSlash}
        title="Your category isn't available right now"
        description="Contact us to change packages."
        actionSlot={<ButtonLink to={ROUTES.CONTACT}>Contact us</ButtonLink>}
      />
    )
  } else if (pkg.editsLeftThisMonth === 0) {
    content = (
      <EmptyState
        icon={CalendarClock}
        title="No edits left this month"
        description={`You can edit it again from ${nextEditDate()}.`}
        actionSlot={backToPackages}
      />
    )
  } else {
    content = (
      <PackageForm
        // A fresh form if the package reloads with other values
        key={pkg.updatedAt}
        categoryName={category.name}
        fields={category.attributes}
        defaultValues={packageToForm(pkg, category.attributes)}
        submitLabel="Save changes"
        onSave={save}
        onSaveError={saveError}
      />
    )
  }

  const showNote = pkg && !notFound && !notApproved && !pkg.locked

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <Link to={ROUTES.VENDOR_PACKAGES} className={backLinkClasses}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to packages
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">
          {pkg && !notFound ? `Edit ${pkg.name}` : 'Edit package'}
        </h1>
        {pkg && !notFound && !notApproved && pkg.visibility === 'PRIVATE' && (
          <p className="text-body text-fg-secondary">
            Private, for{' '}
            <span className="font-medium text-fg">{packageCoupleText(pkg.coupleNames)}</span>.
            This and the couple can&apos;t be changed.
          </p>
        )}
        {showNote && pkg.editsLeftThisMonth !== 0 && (
          <p className="text-body text-fg-secondary">{editNote(pkg)}</p>
        )}
      </header>
      {content}
    </PageContainer>
  )
}
