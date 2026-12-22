import PageContainer from '../../../components/layout/PageContainer'
import WeddingDetailsCard from '../../tasks/components/WeddingDetailsCard'
import AccountDetailsCard from '../components/AccountDetailsCard'

// /couple/profile (SMW-120). The two cards load separately, so one failing doesn't hide the other
export default function CoupleProfilePage() {
  return (
    <PageContainer className="flex flex-col gap-8 py-10">
      <title>Your profile – Start My Wedding</title>

      <header className="flex flex-col gap-1">
        <h1 className="text-h2 text-fg">Your profile</h1>
        <p className="text-body text-fg-secondary">Your account and your wedding day.</p>
      </header>

      <AccountDetailsCard />
      <WeddingDetailsCard />
    </PageContainer>
  )
}
