import { useId, useState } from 'react'
import { ArrowRight, Minus, Plus } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { cn } from '../../../utils/cn'

const FAQS = [
  {
    question: 'How does the wedding budget work?',
    answer:
      'You set one total budget for your wedding. When you select a vendor package, its price is deducted from that budget, so you always see how much is left.',
  },
  {
    question: 'How much is the advance payment?',
    answer:
      'The advance is 10–20% of the package price. Each vendor sets the exact percentage for their packages.',
  },
  {
    question: 'When and how do we pay the advance?',
    answer:
      'The advance is paid through the platform only, between 30 and 14 days before your wedding date. Never pay a vendor outside the platform.',
  },
  {
    question: 'Can we change our wedding date after booking?',
    answer:
      'You can, but changing your wedding date cancels your confirmed bookings. Talk to your vendors before you change it.',
  },
  {
    question: 'What else can we plan here?',
    answer:
      'Besides vendors and your budget, you can manage your guest list, send invitations and track RSVPs, all in one place.',
  },
]

export default function LandingFaq() {
  return (
    <section aria-labelledby="landing-faq-title" className="bg-surface py-16">
      <PageContainer className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 id="landing-faq-title" className="text-h2 text-fg">
            Frequently asked questions
          </h2>
          <p className="text-body-lg text-fg-secondary">
            Quick answers about budgets, bookings and payments.
          </p>
        </div>

        <ul className="flex flex-col gap-3">
          {FAQS.map((faq, i) => (
            <FaqItem key={faq.question} {...faq} defaultOpen={i === 0} />
          ))}
        </ul>

        <div className="flex flex-col items-start gap-4 rounded-card bg-primary p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex flex-col gap-1">
            <p className="text-h4 text-on-brand">Still have questions?</p>
            <p className="text-body text-on-brand-soft">
              Join the conversation and get tips from other couples.
            </p>
          </div>
          <ButtonLink to={ROUTES.FORUM} variant="secondary" leftIcon={<ArrowRight />}>
            Explore community
          </ButtonLink>
        </div>
      </PageContainer>
    </section>
  )
}

type FaqItemProps = { question: string; answer: string; defaultOpen: boolean }

// Button + aria-expanded/aria-controls; the answer is hidden (not just invisible) when closed
function FaqItem({ question, answer, defaultOpen }: FaqItemProps) {
  const [open, setOpen] = useState(defaultOpen)
  const buttonId = useId()
  const panelId = useId()
  const Icon = open ? Minus : Plus

  return (
    <li className="rounded-card-sm bg-subtle">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 rounded-card-sm p-4 text-left text-body font-semibold text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary sm:px-6"
        >
          {question}
          <span
            aria-hidden="true"
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-pill border-2',
              open
                ? 'border-primary bg-primary text-on-brand'
                : 'border-line-default text-fg-secondary',
            )}
          >
            <Icon className="size-3.5" />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!open}
        className="px-4 pb-4 text-body text-fg-secondary sm:px-6"
      >
        <p>{answer}</p>
      </div>
    </li>
  )
}
