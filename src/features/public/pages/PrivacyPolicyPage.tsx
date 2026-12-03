import LegalPage from '../components/LegalPage'
import { privacyPolicy } from '../content/privacyPolicy'

// SMW-69
export default function PrivacyPolicyPage() {
  return <LegalPage content={privacyPolicy} />
}
