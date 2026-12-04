import { ArrowRight } from 'lucide-react'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'

export default function AboutCallToAction() {
  return (
    <section
      aria-labelledby="about-cta-title"
      className="flex flex-col items-start gap-4 rounded-card border border-line-default bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
    >
      <div className="flex flex-col gap-1">
        <h2 id="about-cta-title" className="text-h2 text-fg">
          Ready to plan your big day?
        </h2>
        <p className="text-body text-fg-secondary">
          Create a free account and meet vendors who fit your story.
        </p>
      </div>
      <ButtonLink
        to={ROUTES.REGISTER}
        variant="gradient"
        leftIcon={<ArrowRight />}
        className="shrink-0"
      >
        Get started
      </ButtonLink>
    </section>
  )
}
