import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { CircleCheck, Store } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import ButtonLink from '../../../components/ui/ButtonLink'
import FormAlert from '../../../components/form/FormAlert'
import AuthCard from '../components/AuthCard'
import AuthSplitCard from '../components/AuthSplitCard'
import AuthStepLabel from '../components/AuthStepLabel'
import VendorApplicationForm from '../components/VendorApplicationForm'
import { authLinkClasses } from '../components/authLinkClasses'
import { clearPendingVerification } from '../utils/pendingVerification'
import {
  clearVendorApplicationToken,
  getVendorApplicationToken,
} from '../utils/vendorApplicationToken'
import businessPhoto from '../../../assets/auth/register-vendor-business.jpg'

// Set after a successful submit. Kept in the history entry, so a refresh still shows "submitted"
function wasSubmitted(state: unknown) {
  return typeof state === 'object' && state !== null && 'submitted' in state && state.submitted === true
}

// Vendor sign-up step 2 of 2 (SMW-97), right after the email code (SMW-93)
export default function VendorApplicationPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const submitted = wasSubmitted(useLocation().state)
  // Read once on load; the form reads it again before sending
  const [application, setApplication] = useState(getVendorApplicationToken)
  // 409: they already have an application or a vendor profile
  const [notAllowed, setNotAllowed] = useState(false)

  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  if (submitted) {
    return (
      <AuthCard
        icon={CircleCheck}
        title="Application submitted"
        description="Thanks! Our team will review your application and email you when it's decided. You can log in once it's approved."
      >
        <ButtonLink to={ROUTES.HOME} variant="gradient" fullWidth>
          Back to home
        </ButtonLink>
      </AuthCard>
    )
  }

  if (notAllowed) {
    return (
      <AuthCard
        icon={Store}
        title="You've already applied"
        description="We can only take one application per vendor account."
      >
        <div className="flex flex-col gap-5">
          <FormAlert variant="info">
            You already have an application or vendor profile with this email. We'll email you when
            it's decided, or{' '}
            <Link to={ROUTES.LOGIN} className={authLinkClasses}>
              log in
            </Link>{' '}
            if it's been approved.
          </FormAlert>
          <ButtonLink to={ROUTES.HOME} variant="gradient" fullWidth>
            Back to home
          </ButtonLink>
        </div>
      </AuthCard>
    )
  }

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

  const handleSubmitted = () => {
    // The token is used up and sign-up is over
    clearVendorApplicationToken()
    clearPendingVerification()
    // Replace: Back shouldn't return to the filled-in form
    navigate(ROUTES.REGISTER_VENDOR_APPLICATION, { replace: true, state: { submitted: true } })
  }

  const handleExpired = () => {
    clearVendorApplicationToken()
    setApplication(null)
  }

  const handleNotAllowed = () => {
    // The token can't be used for anything else
    clearVendorApplicationToken()
    clearPendingVerification()
    setNotAllowed(true)
  }

  return (
    <AuthSplitCard
      image={businessPhoto}
      imageTitle="Show couples what you do best."
      imageText="Tell us about your business so our team can review it and get you listed."
      eyebrow={<AuthStepLabel current={2} total={2} label="Business details" />}
      title="Tell us about your business"
      description="Our team reviews every application. You can log in once yours is approved."
    >
      <VendorApplicationForm
        onSubmitted={handleSubmitted}
        onExpired={handleExpired}
        onNotAllowed={handleNotAllowed}
      />
    </AuthSplitCard>
  )
}
