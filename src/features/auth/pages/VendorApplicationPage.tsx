import { useState } from 'react'
import { Store } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import ButtonLink from '../../../components/ui/ButtonLink'
import FormAlert from '../../../components/form/FormAlert'
import AuthCard from '../components/AuthCard'
import { getVendorApplicationToken } from '../utils/vendorApplicationToken'

// Placeholder — Member 1 (SMW-97). Vendor sign-up step 2: the business details form.
// Reached right after a vendor verifies their email code (token in sessionStorage)
export default function VendorApplicationPage() {
  // Read once on load; SMW-97 re-checks it before submitting
  const [application] = useState(getVendorApplicationToken)

  if (!application) {
    return (
      <AuthCard
        icon={Store}
        title="Your application has expired"
        description="This step only works for a while after you verify your email, and only in the same browser tab."
      >
        <div className="flex flex-col gap-5">
          <FormAlert>Register again with this email to continue.</FormAlert>
          <ButtonLink to={ROUTES.REGISTER_VENDOR} variant="gradient" fullWidth>
            Register again
          </ButtonLink>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      icon={Store}
      title="Tell us about your business"
      description="Your email is verified. Next, you'll add your business details for our team to review."
    >
      <p className="text-body text-fg-tertiary">Coming soon</p>
    </AuthCard>
  )
}
