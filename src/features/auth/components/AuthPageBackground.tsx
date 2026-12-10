import { Outlet } from 'react-router'
import { WhiteAuthPageContext } from './whiteAuthPageContext'

// Pathless route inside PublicLayout for the sign-up pages (SMW-92/93): white page in light
// mode, normal canvas in dark. Fills the height so the cards can centre themselves
export default function AuthPageBackground() {
  return (
    <WhiteAuthPageContext value={true}>
      <div className="flex flex-1 flex-col bg-surface dark:bg-canvas">
        <Outlet />
      </div>
    </WhiteAuthPageContext>
  )
}
