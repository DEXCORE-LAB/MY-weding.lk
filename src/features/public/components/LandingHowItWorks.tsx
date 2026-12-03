import PageContainer from '../../../components/layout/PageContainer'

const STEPS = [
  { title: 'Create an account', text: 'Sign up as a couple in under a minute.' },
  { title: 'Browse vendors', text: 'Search by category, district and budget.' },
  { title: 'Compare & message', text: 'Compare packages and chat with the vendors you like.' },
  {
    title: 'Book & pay securely',
    text: 'Lock in your date and pay the advance safely through the platform.',
  },
  { title: 'Celebrate your day', text: 'Enjoy your wedding while we keep track of the rest.' },
]

export default function LandingHowItWorks() {
  return (
    <section
      aria-labelledby="landing-how-title"
      className="bg-linear-to-b from-primary to-secondary py-16"
    >
      <PageContainer>
        <div className="mb-10 flex flex-col items-center gap-2 text-center">
          <p className="text-label text-on-brand-soft uppercase">How it works</p>
          <h2 id="landing-how-title" className="text-h2 text-on-brand">
            Five simple steps to your big day
          </h2>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center"
            >
              {/* The <ol> already tells screen readers the number */}
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-pill bg-primary text-button text-on-brand"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-h4 text-fg">{step.title}</h3>
              <p className="text-body text-fg-secondary">{step.text}</p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </section>
  )
}
