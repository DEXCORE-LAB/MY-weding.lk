import { toast } from 'sonner'
import { getErrorMessage } from '../utils/getErrorMessage'

type PromiseMessages<T> = {
  loading: string
  success: string | ((data: T) => string)
  // Used when the error has no backend message
  error?: string
}

// App-wide toasts. Toasts are inert behind an open <dialog>: inside a modal use FormAlert
export const notify = {
  success: (message: string) => toast.success(message),

  info: (message: string) => toast.info(message),

  // A string is shown as is; anything else goes through getErrorMessage
  error: (errorOrMessage: unknown, fallback?: string) =>
    toast.error(
      typeof errorOrMessage === 'string'
        ? errorOrMessage
        : getErrorMessage(errorOrMessage, fallback),
      { duration: 6000 },
    ),

  promise: <T>(promise: Promise<T> | (() => Promise<T>), messages: PromiseMessages<T>) =>
    toast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: (err: unknown) => getErrorMessage(err, messages.error),
    }),
}
