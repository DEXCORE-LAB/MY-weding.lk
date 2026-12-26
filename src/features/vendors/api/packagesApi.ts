import { api } from '../../../lib/axios'
import type {
  BookingCouple,
  OwnPackage,
  PackageCreateRequest,
  PackageListing,
  PackageUpdateRequest,
} from '../types/package'
import type { VendorMe, VendorProfileUpdateRequest } from '../types/vendorMe'

// Vendor: own business profile (package form + business profile page).
// 403 VENDOR_NOT_APPROVED when not approved; 403 without a code for other roles
export async function getVendorMe(signal?: AbortSignal) {
  const { data } = await api.get<VendorMe>('/vendor/me', { signal })
  return data
}

// Replaces all 7 editable fields; 400 with fieldErrors, 403 like GET (SMW-121)
export async function updateVendorMe(body: VendorProfileUpdateRequest) {
  const { data } = await api.put<VendorMe>('/vendor/me', body)
  return data
}

// Vendor: own packages

// Every status, private ones too; deleted ones are left out
export async function getOwnPackages(signal?: AbortSignal) {
  const { data } = await api.get<OwnPackage[]>('/vendor/packages', { signal })
  return data
}

// 201 with the new package, always a DRAFT. 400 PACKAGE_LIMIT_REACHED at the public limit;
// private: 400 fieldErrors[coupleUserId] "Unknown couple" if that couple never sent a request
export async function createPackage(body: PackageCreateRequest) {
  const { data } = await api.post<OwnPackage>('/vendor/packages', body)
  return data
}

export async function publishPackage(id: number) {
  const { data } = await api.post<OwnPackage>(`/vendor/packages/${id}/publish`)
  return data
}

// A draft stays a draft
export async function unpublishPackage(id: number) {
  const { data } = await api.post<OwnPackage>(`/vendor/packages/${id}/unpublish`)
  return data
}

// One own package; 404 for another vendor's or a deleted one
export async function getOwnPackage(id: number, signal?: AbortSignal) {
  const { data } = await api.get<OwnPackage>(`/vendor/packages/${id}`, { signal })
  return data
}

// Replaces the fields and every attribute (one left out is removed). 400 PACKAGE_LOCKED or
// PACKAGE_EDIT_LIMIT_REACHED; visibility and couple stay as created, so they're never sent
export async function updatePackage(id: number, body: PackageUpdateRequest) {
  const { data } = await api.put<OwnPackage>(`/vendor/packages/${id}`, body)
  return data
}

// 400 PACKAGE_LOCKED when it has a confirmed booking
export async function deletePackage(id: number) {
  await api.delete(`/vendor/packages/${id}`)
}

// Couples who sent this vendor a booking request, any status (SMW-134), for the private
// package couple picker. 403 VENDOR_NOT_APPROVED like the package calls
export async function getBookingCouples(signal?: AbortSignal) {
  const { data } = await api.get<BookingCouple[]>('/vendor/booking-couples', { signal })
  return data
}

// Couple: private packages made for them

export async function getCouplePackages(signal?: AbortSignal) {
  const { data } = await api.get<PackageListing[]>('/couple/packages', { signal })
  return data
}

// Public, 1 to 4 ids, answered in the same order. One hidden id = 404 for the whole request.
// An expired token counts as a guest here, so refresh it before calling this when logged in
export async function comparePackages(ids: readonly number[], signal?: AbortSignal) {
  const { data } = await api.get<PackageListing[]>('/vendors/packages', {
    params: { ids: ids.join(',') },
    signal,
  })
  return data
}
