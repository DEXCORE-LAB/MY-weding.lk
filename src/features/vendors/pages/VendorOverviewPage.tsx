import { Package } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'

// Vendor home. Only packages so far (SMW-110); the rest comes in later sprints
export default function VendorOverviewPage() {
  return (
    <PageContainer className="py-10">
      <h1 className="text-h2 text-fg">Vendor overview</h1>
      <p className="mt-1 text-body text-fg-secondary">More vendor tools are coming soon.</p>

      <section
        aria-labelledby="overview-packages"
        className="mt-8 flex max-w-xl flex-col items-start gap-3 rounded-card-sm border border-line-subtle bg-surface p-6"
      >
        <span className="flex size-10 items-center justify-center rounded-pill bg-soft text-fg-brand">
          <Package className="size-5" aria-hidden="true" />
        </span>
        <h2 id="overview-packages" className="text-h3 text-fg">
          Packages
        </h2>
        <p className="text-body text-fg-secondary">
          See your packages and which ones couples can find.
        </p>
        <ButtonLink to={ROUTES.VENDOR_PACKAGES}>View packages</ButtonLink>
      </section>
    </PageContainer>
  )
}
