import { ArrowRight, Camera } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'

// TODO(M3): show real gallery photos here once the gallery (SMW-80) has posts
export default function LandingGalleryTeaser() {
  return (
    <section aria-labelledby="landing-gallery-title" className="bg-canvas py-16">
      <PageContainer>
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 rounded-card-lg bg-surface p-8 text-center sm:p-10">
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-pill bg-subtle text-fg-secondary"
          >
            <Camera className="size-6" />
          </span>
          <p className="text-label text-fg-secondary uppercase">Real weddings</p>
          <h2 id="landing-gallery-title" className="text-h2 text-fg">
            Real weddings, real stories
          </h2>
          <p className="text-body-lg text-fg-secondary">
            See wedding moments shared by couples, and find ideas and vendors for your own day.
          </p>
          <ButtonLink
            to={ROUTES.GALLERY}
            variant="outline"
            leftIcon={<ArrowRight />}
            className="mt-2"
          >
            Visit the gallery
          </ButtonLink>
        </div>
      </PageContainer>
    </section>
  )
}
