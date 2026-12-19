import { LogIn, Scale, X } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import FormAlert from '../../../components/form/FormAlert'
import PageContainer from '../../../components/layout/PageContainer'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import CompareSkeleton from '../components/CompareSkeleton'
import CompareTable from '../components/CompareTable'
import { COMPARE_LIMIT } from '../constants/packageLimits'
import { useCategories } from '../hooks/useCategories'
import { useCompareList } from '../hooks/useCompareList'
import { useComparePackages } from '../hooks/useComparePackages'
import { parseCompareIds } from '../utils/parseCompareIds'

// /vendors/compare?ids=6,8 (SMW-110). One route for everyone, so links follow the role
export default function ComparePackagesPage() {
  const [searchParams] = useSearchParams()
  const { ids, tooMany } = parseCompareIds(searchParams.get('ids'))
  const navigate = useNavigate()
  const { user } = useAuth()
  const categories = useCategories()
  const { query: compare, loginLost } = useComparePackages(ids)
  const location = useLocation()
  const compareList = useCompareList()

  const isCouple = user?.role === 'COUPLE'
  const vendorsLink = isCouple ? ROUTES.COUPLE_VENDORS : ROUTES.VENDORS
  const vendorLink = (vendorId: number) =>
    isCouple ? ROUTES.coupleVendorDetail(vendorId) : ROUTES.vendorDetail(vendorId)
  const categoryName = (code: string) => categories.data?.find((c) => c.code === code)?.name

  const showIds = (next: number[]) => navigate(ROUTES.vendorsCompare(next))
  // Keep the saved "Add to compare" list in step; ids not in it are left alone
  const remove = (id: number) => {
    compareList.removeIds([id])
    showIds(ids.filter((other) => other !== id))
  }
  const clearAll = () => {
    compareList.removeIds(ids)
    showIds([])
  }

  const clearAllButton = (
    <Button variant="outline" leftIcon={<X />} onClick={clearAll}>
      Clear all
    </Button>
  )

  let content
  if (ids.length === 0) {
    content = (
      <EmptyState
        icon={Scale}
        title="Nothing to compare yet"
        description={`Compare up to ${COMPARE_LIMIT} packages side by side.`}
        actionSlot={<ButtonLink to={vendorsLink}>Browse vendors</ButtonLink>}
      />
    )
  } else if (loginLost) {
    // The user was just logged out; no guest results until a reload (SN's rule)
    content = (
      <EmptyState
        icon={LogIn}
        title="Couldn't confirm your login"
        description="Log in again to compare these packages, including any made just for you."
        actionSlot={
          <ButtonLink to={ROUTES.loginWithRedirect(location.pathname + location.search)}>
            Log in
          </ButtonLink>
        }
      />
    )
  } else if (compare.isPending) {
    content = <CompareSkeleton />
  } else if (getErrorStatus(compare.error) === 404) {
    // The backend doesn't say which one, so let the visitor remove ids
    content = (
      <div className="flex flex-col gap-4">
        <FormAlert>
          One of these packages isn&apos;t available. It may have been removed or hidden.
          Remove one below, or clear the list.
        </FormAlert>
        <ul className="flex flex-wrap gap-2" aria-label="Packages in this comparison">
          {ids.map((id) => (
            <li key={id}>
              <Button variant="secondary" leftIcon={<X />} onClick={() => remove(id)}>
                Package {id}
                <span className="sr-only"> (remove)</span>
              </Button>
            </li>
          ))}
        </ul>
        <div>{clearAllButton}</div>
      </div>
    )
  } else if (!compare.data) {
    content = (
      <ErrorState
        title="Couldn't load the comparison"
        error={compare.error}
        onRetry={compare.refetch}
        isRetrying={compare.isFetching}
      />
    )
  } else {
    const count = compare.data.length
    content = (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-body text-fg-secondary">
            Comparing {count} {count === 1 ? 'package' : 'packages'}.
          </p>
          {clearAllButton}
        </div>
        <CompareTable
          listings={compare.data}
          onRemove={remove}
          vendorLink={vendorLink}
          categoryName={categoryName}
        />
      </div>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-8 sm:py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg sm:text-h1">Compare packages</h1>
        <p className="text-body text-fg-secondary">
          See prices, advances and what&apos;s included side by side.
        </p>
      </header>
      {/* Outside content so it shows in every state, not only with results */}
      {tooMany && (
        <FormAlert variant="info">
          You can compare up to {COMPARE_LIMIT} packages, so only the first {COMPARE_LIMIT}{' '}
          are shown.
        </FormAlert>
      )}
      {content}
    </PageContainer>
  )
}
