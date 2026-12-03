import LandingBenefits from '../components/LandingBenefits'
import LandingCallToAction from '../components/LandingCallToAction'
import LandingFaq from '../components/LandingFaq'
import LandingGalleryTeaser from '../components/LandingGalleryTeaser'
import LandingHero from '../components/LandingHero'
import LandingHowItWorks from '../components/LandingHowItWorks'
import LandingVendors from '../components/LandingVendors'

// SMW-63
export default function LandingPage() {
  return (
    <>
      <LandingHero />
      <LandingBenefits />
      <LandingVendors />
      <LandingHowItWorks />
      <LandingGalleryTeaser />
      <LandingFaq />
      <LandingCallToAction />
    </>
  )
}
