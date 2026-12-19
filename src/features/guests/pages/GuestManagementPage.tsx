import PageContainer from '../../../components/layout/PageContainer'
import GuestStatCards from '../components/GuestStatCards'
import HouseholdList from '../components/HouseholdList'
import { useGuestSummary } from '../hooks/useGuestSummary'

// /couple/guests (SMW-114). Summary and households load separately,
// so one failing doesn't break the other
export default function GuestManagementPage() {
  const summary = useGuestSummary()

  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>Guest list – Start My Wedding</title>

      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">Guest list</h1>
        <p className="text-body text-fg-secondary">
          Your households, their guests and who's coming, in one place.
        </p>
      </header>

      <GuestStatCards
        data={summary.data}
        isError={summary.isError}
        isFetching={summary.isFetching}
        refetch={summary.refetch}
      />

      <HouseholdList />
    </PageContainer>
  )
}
