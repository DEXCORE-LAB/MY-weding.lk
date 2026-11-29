import PageContainer from '../../../components/layout/PageContainer'
import ContactDetails from '../components/ContactDetails'
import ContactForm from '../components/ContactForm'

// SMW-71
export default function ContactPage() {
  return (
    <PageContainer className="py-10">
      <header className="mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-h1 text-fg">Contact us</h1>
        <p className="text-body-lg text-fg-secondary">
          Questions about planning your wedding, listing your business or your account? Send
          us a message and our team will reply by email.
        </p>
      </header>

      {/* Stacked on mobile: form first, then the other ways to reach us */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ContactForm />
        </div>
        <ContactDetails />
      </div>
    </PageContainer>
  )
}
