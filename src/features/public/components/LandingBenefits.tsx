import { BadgeCheck, ClipboardList, ShieldCheck, Wallet, type LucideIcon } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'

type Benefit = { icon: LucideIcon; title: string; text: string }

const BENEFITS: Benefit[] = [
  {
    icon: ClipboardList,
    title: 'Stress-free planning',
    text: 'Keep your vendors, bookings and budget together in one calm place.',
  },
  {
    icon: BadgeCheck,
    title: 'Trusted vendors',
    text: 'Browse approved photographers, venues and more, with reviews from real couples.',
  },
  {
    icon: Wallet,
    title: 'Smart budgeting',
    text: 'Set a total budget and see what is left as you choose vendor packages.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure booking',
    text: 'Message vendors, lock in your date and pay the advance safely through the platform.',
  },
]

export default function LandingBenefits() {
  return (
    <section
      aria-labelledby="landing-benefits-title"
      className="bg-linear-to-b from-primary to-secondary py-16"
    >
      <PageContainer>
        <div className="mb-10 flex flex-col items-center gap-2 text-center">
          <p className="text-label text-on-brand-soft uppercase">Why couples love us</p>
          <h2 id="landing-benefits-title" className="text-h2 text-on-brand">
            Everything you need, beautifully organised
          </h2>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col gap-3 rounded-card bg-surface p-6">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-pill bg-subtle text-fg-secondary"
              >
                <Icon className="size-5" />
              </span>
              <h3 className="text-h4 text-fg">{title}</h3>
              <p className="text-body text-fg-secondary">{text}</p>
            </li>
          ))}
        </ul>
      </PageContainer>
    </section>
  )
}
