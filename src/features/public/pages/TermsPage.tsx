import LegalPage from '../components/LegalPage'
import { termsOfUse } from '../content/termsOfUse'

// SMW-69
export default function TermsPage() {
  return <LegalPage content={termsOfUse} />
}
