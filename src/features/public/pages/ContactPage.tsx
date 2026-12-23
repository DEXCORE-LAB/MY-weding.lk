import PageContainer from '../../../components/layout/PageContainer'
import ContactDetails from '../components/ContactDetails'
import SupportCenterCard from '../components/SupportCenterCard'

// SMW-71, details only since SMW-141
export default function ContactPage() {
  return (
    <PageContainer className="py-10">
      <header className="mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-h1 text-fg">Contact us</h1>
        <p className="text-body-lg text-fg-secondary">
          Questions about planning your wedding, listing your business or your account? Here is
          how to reach our team.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        <ContactDetails />
        <SupportCenterCard />
      </div>
    </PageContainer>
  )
}
