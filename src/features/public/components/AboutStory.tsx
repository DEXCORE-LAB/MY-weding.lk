import { Heart } from 'lucide-react'

export default function AboutStory() {
  return (
    <div className="grid gap-6 md:grid-cols-3 md:items-start">
      <section
        aria-labelledby="about-story-title"
        className="flex flex-col gap-3 rounded-card border border-line-default bg-surface p-6 sm:p-8 md:col-span-2"
      >
        <h2 id="about-story-title" className="text-h2 text-fg">
          Our story
        </h2>
        <p className="text-body-lg text-fg-secondary">
          Start My Wedding began as a university project by five students who saw how stressful
          wedding planning in Sri Lanka can be: calling vendor after vendor, tracking budgets in
          notebooks, and chasing guest lists across WhatsApp groups. We wanted one place where
          couples can find trusted vendors, plan every detail and stay on budget, and where
          vendors can reach the couples looking for them.
        </p>
        <p className="text-body-lg text-fg-secondary">
          Today couples can compare verified vendors, chat, agree on custom offers and pay
          securely, while vendors get a simple dashboard to manage bookings and grow their
          business.
        </p>
      </section>

      <section
        aria-labelledby="about-mission-title"
        className="flex flex-col gap-3 rounded-card border border-line-default bg-surface p-6 sm:p-8"
      >
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-pill bg-subtle text-fg-secondary"
        >
          <Heart className="size-5" />
        </span>
        <h2 id="about-mission-title" className="text-h3 text-fg">
          Our mission
        </h2>
        <p className="text-body-lg text-fg">
          To make every Sri Lankan wedding stress-free, transparent and truly personal.
        </p>
      </section>
    </div>
  )
}
