import { useState } from 'react'
import { ArrowRight, Store, Tags } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Skeleton from '../../../components/ui/Skeleton'
import { ROUTES } from '../../../constants/routes'
import { cn } from '../../../utils/cn'
import VendorCard from '../../vendors/components/VendorCard'
import VendorGridSkeleton from '../../vendors/components/VendorGridSkeleton'
import { vendorGridClasses } from '../../vendors/components/vendorGridClasses'
import { useCategories } from '../../vendors/hooks/useCategories'
import { useVendors } from '../../vendors/hooks/useVendors'
import type { Category } from '../../vendors/types/vendor'
import LandingCategoryChips from './LandingCategoryChips'

const PREVIEW_SIZE = 4

export default function LandingVendors() {
  const categories = useCategories()
  const [pickedCode, setPickedCode] = useState<string>()

  const list = categories.data ?? []
  // First category until the couple picks one
  const selected = list.find((c) => c.code === pickedCode) ?? list[0]

  let body
  if (categories.isPending) {
    body = (
      <>
        <div aria-hidden="true" className="flex gap-2 overflow-hidden p-1">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-9 w-28 shrink-0 rounded-pill" />
          ))}
        </div>
        <VendorGridSkeleton count={PREVIEW_SIZE} />
      </>
    )
  } else if (categories.isError) {
    body = (
      <ErrorState
        title="Couldn't load vendor categories"
        titleAs="h3"
        error={categories.error}
        onRetry={categories.refetch}
        isRetrying={categories.isFetching}
      />
    )
  } else if (!selected) {
    body = (
      <EmptyState
        icon={Tags}
        title="No vendor categories yet"
        description="Categories will show up here soon."
        titleAs="h3"
      />
    )
  } else {
    body = (
      <>
        <LandingCategoryChips categories={list} value={selected.code} onChange={setPickedCode} />
        <VendorPreview category={selected} />
      </>
    )
  }

  return (
    // Surface, not subtle: VendorCard's empty image area is bg-subtle and would vanish
    <section aria-labelledby="landing-vendors-title" className="bg-surface py-16">
      <PageContainer className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-label text-fg-secondary uppercase">Vendors</p>
            <h2 id="landing-vendors-title" className="text-h2 text-fg">
              Find your perfect vendors
            </h2>
          </div>
          <ButtonLink
            to={
              selected
                ? { pathname: ROUTES.VENDORS, search: `?category=${selected.code}` }
                : ROUTES.VENDORS
            }
            variant="outline"
            leftIcon={<ArrowRight />}
            className="self-start sm:self-auto"
          >
            See all vendors
            {selected && <span className="sr-only"> in {selected.name}</span>}
          </ButtonLink>
        </div>
        {body}
      </PageContainer>
    </section>
  )
}

// The first few vendors of one category (the API has no "featured" sort yet)
function VendorPreview({ category }: { category: Category }) {
  const vendors = useVendors({ filters: { category: category.code }, page: 0, size: PREVIEW_SIZE })
  const { data, isPlaceholderData } = vendors
  // Don't flash the last category's empty message while the new one loads
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0

  if (vendors.isPending || isLoadingFromEmpty) {
    return <VendorGridSkeleton count={PREVIEW_SIZE} />
  }
  if (vendors.isError || !data) {
    return (
      <ErrorState
        title="Couldn't load vendors"
        titleAs="h3"
        error={vendors.error}
        onRetry={vendors.refetch}
        isRetrying={vendors.isFetching}
      />
    )
  }
  if (data.content.length === 0) {
    return (
      <EmptyState
        icon={Store}
        title={`No ${category.name} vendors yet`}
        description="Approved vendors in this category will show up here soon."
        titleAs="h3"
      />
    )
  }
  return (
    <ul
      className={cn(vendorGridClasses, isPlaceholderData && 'opacity-60')}
      aria-busy={isPlaceholderData}
    >
      {data.content.map((vendor) => (
        <li key={vendor.id}>
          <VendorCard vendor={vendor} />
        </li>
      ))}
    </ul>
  )
}
