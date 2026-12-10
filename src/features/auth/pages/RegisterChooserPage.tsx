import { Link, Navigate } from 'react-router'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import PageContainer from '../../../components/layout/PageContainer'
import AccountTypeCard from '../components/AccountTypeCard'
import { authLinkClasses } from '../components/authLinkClasses'
import coupleImage from '../../../assets/register/couple.jpg'
import vendorImage from '../../../assets/register/vendor.jpg'

// SMW-92: pick couple or vendor before the register form
export default function RegisterChooserPage() {
  const { user } = useAuth()
  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  return (
    // White page in light mode only; dark keeps the normal canvas
    <div className="flex flex-1 flex-col bg-surface dark:bg-canvas">
      <PageContainer className="flex flex-1 flex-col items-center justify-center py-10">
        <div className="mb-8 flex flex-col gap-2 text-center">
          <h1 className="text-h1 text-fg">Join Start My Wedding</h1>
          <p className="text-body-lg text-fg-secondary">Choose how you would like to get started</p>
        </div>

        <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2">
          <AccountTypeCard
            title="I'm planning a wedding"
            description="Find vendors, manage your budget and organise every detail of your big day."
            image={coupleImage}
            imageAlt="A bride and groom smiling together by a bright window"
            to={ROUTES.REGISTER_COUPLE}
            actionLabel="Join as a couple"
          />
          <AccountTypeCard
            title="I'm a wedding vendor"
            description="Showcase your services, manage bookings and get discovered by couples."
            image={vendorImage}
            imageAlt="A dressmaker fitting a lace wedding dress on a mannequin"
            to={ROUTES.REGISTER_VENDOR}
            actionLabel="Join as a vendor"
          />
        </div>

        <p className="mt-8 text-center text-body text-fg">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className={authLinkClasses}>
            Log in
          </Link>
        </p>
      </PageContainer>
    </div>
  )
}
