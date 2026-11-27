import { Outlet, ScrollRestoration } from 'react-router'

// Wraps every route: new pages start at the top, Back/Forward restores the old position
export default function RootLayout() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  )
}
