// The task a couple is finding a vendor for, so the booking pop-up can select it.
// Kept for this browser tab only; an old id is harmless, it just isn't in the list
const KEY = 'smw-booking-task'

export function rememberBookingTask(taskId: number) {
  try {
    sessionStorage.setItem(KEY, String(taskId))
  } catch {
    // Storage blocked: the couple picks the task by hand
  }
}

export function getBookingTask() {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function forgetBookingTask() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing was stored
  }
}
