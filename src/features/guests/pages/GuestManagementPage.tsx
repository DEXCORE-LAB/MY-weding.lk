import { useRef } from 'react'
import PageContainer from '../../../components/layout/PageContainer'
import PromoBanner from '../../../components/ui/PromoBanner'
import BulkUploadCard from '../components/BulkUploadCard'
import GuestList from '../components/GuestList'
import GuestStatCards from '../components/GuestStatCards'
import HouseholdList from '../components/HouseholdList'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { useGuestFilters } from '../hooks/useGuestFilters'
import { useGuestSummary } from '../hooks/useGuestSummary'
import { useHouseholds } from '../hooks/useHouseholds'

// /couple/guests (SMW-114). Summary, households and guests load separately,
// so one failing doesn't break the others
export default function GuestManagementPage() {
  const summary = useGuestSummary()
  // Shared cache with the households section: no extra request
  const households = useHouseholds()
  const { setHousehold } = useGuestFilters()
  const bannerRef = useRef<HTMLDivElement>(null)
  const guestHeadingRef = useRef<HTMLHeadingElement>(null)

  const showGuestsOf = (householdId: number) => {
    setHousehold(householdId)
    guestHeadingRef.current?.focus({ preventScroll: true })
    guestHeadingRef.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>Guest list – Start My Wedding</title>

      {/* The banner takes no ref, so this gets the focus after "Try again" */}
      <div ref={bannerRef} tabIndex={-1} className="outline-none">
        <PromoBanner
          titleAs="h1"
          eyebrow={TEXTS.eyebrow}
          title={TEXTS.pageTitle}
          description={TEXTS.pageIntro}
        />
      </div>

      <GuestStatCards
        data={summary.data}
        households={households.data ?? (households.isError ? null : undefined)}
        isError={summary.isError}
        failures={summary.errorUpdateCount}
        isFetching={summary.isFetching}
        refetch={summary.refetch}
        nextFocusRef={bannerRef}
      />

      <BulkUploadCard />

      <HouseholdList onShowGuests={showGuestsOf} />

      <GuestList headingRef={guestHeadingRef} />
    </PageContainer>
  )
}
