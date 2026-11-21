import { createContext, useContext } from 'react'

type FormFieldContextValue = {
  id: string
  describedBy?: string
  invalid: boolean
}

// Lets Input pick up id + aria props from its FormField
export const FormFieldContext = createContext<FormFieldContextValue | null>(null)

export function useFormField() {
  return useContext(FormFieldContext)
}
