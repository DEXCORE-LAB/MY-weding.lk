import { ArrowRight } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'

export default function LandingHero() {
  const { user } = useAuth()

  return (
    <section
      aria-labelledby="landing-hero-title"
      className="bg-linear-to-b from-canvas via-canvas to-primary pt-8 pb-16"
    >
      <PageContainer className="relative">
        {/* TODO(M3): real hero image from LP */}
        <div
          aria-hidden="true"
          className="h-56 rounded-card-lg bg-linear-to-br from-soft via-tertiary to-secondary sm:h-72 lg:h-112"
        />

        <div className="relative mx-4 -mt-16 flex flex-col gap-3 rounded-card bg-surface p-6 shadow-popup sm:p-8 lg:absolute lg:top-1/2 lg:right-16 lg:mx-0 lg:mt-0 lg:max-w-md lg:-translate-y-1/2">
          <p className="text-label text-fg-brand uppercase">Wedding planning, made easy</p>
          <h1 id="landing-hero-title" className="text-h1 text-fg">
            Discover your dream wedding team
          </h1>
          <p className="text-body text-fg-secondary">
            Find trusted vendors, keep your budget on track and book with confidence, all in
            one place.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {/* Sign-up buttons only for visitors; logged-in users just browse */}
            {user ? (
              <ButtonLink to={ROUTES.VENDORS} variant="gradient" leftIcon={<ArrowRight />}>
                Browse vendors
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to={ROUTES.REGISTER} variant="gradient" leftIcon={<ArrowRight />}>
                  Start planning
                </ButtonLink>
                <ButtonLink to={ROUTES.REGISTER_VENDOR} variant="outline">
                  Join as a vendor
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </PageContainer>
    </section>
  )
}
