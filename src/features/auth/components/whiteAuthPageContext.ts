import { createContext, useContext } from 'react'

// true inside AuthPageBackground (white page in light mode). Cards add a soft shadow there,
// because their border is invisible on white
export const WhiteAuthPageContext = createContext(false)

export function useOnWhiteAuthPage() {
  return useContext(WhiteAuthPageContext)
}
