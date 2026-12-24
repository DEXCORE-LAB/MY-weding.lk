import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import {
  acceptVendorBooking,
  cancelVendorBooking,
  getVendorBooking,
  rejectVendorBooking,
} from '../api/vendorBookingApi'
import { VENDOR_BOOKING_ERROR_CODES } from '../constants/vendorBookingErrorCodes'
import type { VendorBooking, VendorBookingAction } from '../types/vendorBooking'
import { vendorBookingKeys } from './vendorBookingKeys'

// What happened; anything not listed here is thrown, so the pop-up can show it
export type VendorBookingOutcome =
  | { kind: 'done'; booking: VendorBooking }
  // 409: the booking changed first. booking = its state now, null if that couldn't be loaded
  | { kind: 'changed'; booking: VendorBooking | null }
  | { kind: 'gone' }
  | { kind: 'date-passed' }
  | { kind: 'not-approved' }

const send: Record<VendorBookingAction, (id: number) => Promise<VendorBooking>> = {
  accept: acceptVendorBooking,
  reject: rejectVendorBooking,
  cancel: cancelVendorBooking,
}

async function loadOrNull(id: number) {
  try {
    return await getVendorBooking(id)
  } catch {
    return null
  }
}

async function run(action: VendorBookingAction, id: number): Promise<VendorBookingOutcome> {
  try {
    return { kind: 'done', booking: await send[action](id) }
  } catch (error) {
    const code = getErrorCode(error)
    if (code === VENDOR_BOOKING_ERROR_CODES.BOOKING_STATUS_CHANGE_NOT_ALLOWED) {
      // The 409 doesn't say what changed, so ask for the booking to tell the vendor
      return { kind: 'changed', booking: await loadOrNull(id) }
    }
    if (code === VENDOR_BOOKING_ERROR_CODES.WEDDING_DATE_PASSED) return { kind: 'date-passed' }
    if (code === VENDOR_BOOKING_ERROR_CODES.VENDOR_NOT_APPROVED) return { kind: 'not-approved' }
    if (getErrorStatus(error) === 404) return { kind: 'gone' }
    throw error
  }
}

// Accept, reject or cancel one booking. Stays pending until the lists and count have
// reloaded, so the pop-up buttons stay off and a double click sends one request
export function useVendorBookingAction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ action, id }: { action: VendorBookingAction; id: number }) => {
      const outcome = await run(action, id)
      await queryClient.invalidateQueries({ queryKey: vendorBookingKeys.all })
      return outcome
    },
  })
}

// Loads one booking fresh from the server (never from the cache), e.g. right before the
// Accept pop-up so it shows the wedding date as it is now. Errors are thrown to the caller
export function useLoadVendorBooking() {
  const queryClient = useQueryClient()

  return (id: number) =>
    queryClient.fetchQuery({
      queryKey: vendorBookingKeys.detail(id),
      queryFn: ({ signal }) => getVendorBooking(id, signal),
      staleTime: 0,
      retry: false,
    })
}
