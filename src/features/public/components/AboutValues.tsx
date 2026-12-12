import { Lock, ShieldCheck, Wallet, type LucideIcon } from 'lucide-react'

type Value = { icon: LucideIcon; title: string; text: string }

const VALUES: Value[] = [
  {
    icon: ShieldCheck,
    title: 'Approved vendors',
    text: "Our team reviews every vendor before they're listed. Vendors who submit a business document get a Verified badge.",
  },
  {
    icon: Wallet,
    title: 'Transparent budgets',
    text: 'Clear prices, custom offers and a payment history you can always see.',
  },
  {
    icon: Lock,
    title: 'Secure payments',
    text: 'Advance payments go through PayHere and are held safely until your booking is complete.',
  },
]

export default function AboutValues() {
  return (
    <section aria-labelledby="about-values-title" className="flex flex-col gap-6">
      <h2 id="about-values-title" className="text-h2 text-fg">
        What we stand for
      </h2>

      <ul className="grid gap-4 md:grid-cols-3">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex flex-col gap-3 rounded-card border border-line-default bg-surface p-6"
          >
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-pill bg-subtle text-fg-brand"
            >
              <Icon className="size-5" />
            </span>
            <h3 className="text-h4 text-fg">{title}</h3>
            <p className="text-body text-fg-secondary">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
