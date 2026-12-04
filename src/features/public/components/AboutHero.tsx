export default function AboutHero() {
  return (
    <section
      aria-labelledby="about-hero-title"
      className="relative overflow-hidden rounded-card-lg bg-primary px-6 py-10 sm:px-10 sm:py-14"
    >
      {/* Circles stay clear of the text: white text on tertiary fails contrast */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-16 size-32 rounded-pill bg-tertiary lg:-top-20 lg:-right-12 lg:size-80"
      />
      <div
        aria-hidden="true"
        className="absolute right-60 -bottom-12 hidden size-40 rounded-pill bg-tertiary lg:block"
      />

      <div className="relative flex max-w-lg flex-col items-start gap-4">
        <p className="rounded-pill bg-surface px-3 py-1 text-label text-fg-secondary uppercase">
          About us
        </p>
        <h1 id="about-hero-title" className="text-h1 text-on-brand">
          Planning your Sri Lankan wedding, made simple
        </h1>
        <p className="text-body-lg text-on-brand-soft">
          Start My Wedding brings couples and trusted vendors together in one place, from the
          first budget to the last dance.
        </p>
      </div>
    </section>
  )
}
