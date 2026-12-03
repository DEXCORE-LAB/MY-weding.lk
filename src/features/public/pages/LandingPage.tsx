import LandingBenefits from '../components/LandingBenefits'
import LandingHero from '../components/LandingHero'
import LandingVendors from '../components/LandingVendors'

// SMW-63
export default function LandingPage() {
  return (
    <>
      <LandingHero />
      <LandingBenefits />
      <LandingVendors />
    </>
  )
}
