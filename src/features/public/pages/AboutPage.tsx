import PageContainer from '../../../components/layout/PageContainer'
import AboutCallToAction from '../components/AboutCallToAction'
import AboutHero from '../components/AboutHero'
import AboutStory from '../components/AboutStory'
import AboutTeam from '../components/AboutTeam'
import AboutValues from '../components/AboutValues'

// SMW-68: cards sit on the page background, like the Figma frame
export default function AboutPage() {
  return (
    <PageContainer className="flex flex-col gap-10 py-10 sm:gap-12">
      <AboutHero />
      <AboutStory />
      <AboutValues />
      <AboutTeam />
      <AboutCallToAction />
    </PageContainer>
  )
}
