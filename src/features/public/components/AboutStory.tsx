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
        {/* TODO(M3): placeholder copy, waiting for the PM */}
        <p className="text-body-lg text-fg-secondary">
          We started Start My Wedding after planning our own families' celebrations and seeing
          how much time went into phone calls, spreadsheets and unanswered messages.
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
