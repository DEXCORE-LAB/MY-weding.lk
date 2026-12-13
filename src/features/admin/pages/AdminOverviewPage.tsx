import { Store } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'

// Admin home. Only vendor applications so far; the rest comes in later sprints
export default function AdminOverviewPage() {
  return (
    <PageContainer className="py-10">
      <h1 className="text-h1 text-fg">Admin overview</h1>
      <p className="mt-2 text-body-lg text-fg-secondary">More admin tools are coming soon.</p>

      <section
        aria-labelledby="overview-applications"
        className="mt-8 flex max-w-xl flex-col items-start gap-3 rounded-card-sm border border-line-subtle bg-surface p-6"
      >
        <span className="flex size-10 items-center justify-center rounded-pill bg-soft text-fg-brand">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <h2 id="overview-applications" className="text-h3 text-fg">
          Vendor applications
        </h2>
        <p className="text-body text-fg-secondary">
          Check new vendors&apos; details and proof, then approve or reject them.
        </p>
        <ButtonLink to={ROUTES.ADMIN_VENDOR_APPROVALS}>Review applications</ButtonLink>
      </section>
    </PageContainer>
  )
}
