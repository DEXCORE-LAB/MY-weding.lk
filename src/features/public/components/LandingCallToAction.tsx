import { ArrowRight } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'

// Not PromoBanner: a gradient button on its gradient background is hard to see
export default function LandingCallToAction() {
  return (
    <section
      aria-labelledby="landing-cta-title"
      className="bg-linear-to-b from-canvas to-primary py-16"
    >
      <PageContainer>
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 rounded-card-lg bg-surface p-8 text-center shadow-popup sm:p-10">
          <h2 id="landing-cta-title" className="text-h2 text-fg">
            Ready to plan your dream wedding?
          </h2>
          <p className="text-body-lg text-fg-secondary">
            Find your vendors, keep your budget on track and manage guests, invitations and
            RSVPs, one calm step at a time.
          </p>
          <ButtonLink
            to={ROUTES.REGISTER}
            variant="gradient"
            leftIcon={<ArrowRight />}
            className="mt-2"
          >
            Create your account
          </ButtonLink>
        </div>
      </PageContainer>
    </section>
  )
}
