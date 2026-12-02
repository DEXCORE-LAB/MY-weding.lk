import { useLocation } from 'react-router'
import { LogIn } from 'lucide-react'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import { canPostInForum } from '../constants/forumPermissions'

const boxClasses = 'rounded-card border border-line-subtle bg-surface p-4 sm:p-6'

// Sprint 1: display only. Logged out -> login and back to this thread; admins see nothing
export default function ForumReplyBox() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <div
        className={`${boxClasses} flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between`}
      >
        <p className="text-body text-fg-secondary">Want to join the discussion?</p>
        <ButtonLink
          to={ROUTES.loginWithRedirect(location.pathname + location.search)}
          leftIcon={<LogIn aria-hidden="true" />}
        >
          Log in to reply
        </ButtonLink>
      </div>
    )
  }

  if (!canPostInForum(user.role)) return null

  // The button stays enabled so keyboard users can reach it and get the message
  return (
    <form
      className={`${boxClasses} flex flex-col gap-3`}
      onSubmit={(event) => {
        event.preventDefault()
        notify.info('Replying is coming soon')
      }}
    >
      <FormField label="Your reply" hint="Replying is coming soon.">
        <Textarea rows={4} placeholder="Write a reply…" disabled />
      </FormField>
      <Button type="submit" className="self-end">
        Post reply
      </Button>
    </form>
  )
}
