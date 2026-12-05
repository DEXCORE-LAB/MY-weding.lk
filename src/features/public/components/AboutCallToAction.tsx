import { useAuth } from '../../../hooks/useAuth'
import GetStartedLink from './GetStartedLink'

const SUBTITLE = {
  loggedOut: 'Create a free account and meet vendors who fit your story.',
  loggedIn: 'Pick up where you left off in your dashboard.',
}

export default function AboutCallToAction() {
  // Same check as GetStartedLink: logged-in text only once there is a user
  const { user } = useAuth()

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
          {user ? SUBTITLE.loggedIn : SUBTITLE.loggedOut}
        </p>
      </div>
      <GetStartedLink className="shrink-0">Get started</GetStartedLink>
    </section>
  )
}
