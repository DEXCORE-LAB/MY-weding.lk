import { api } from '../../../lib/axios'
import type { OwnPackage, PackageCreateRequest, PackageListing } from '../types/package'
import type { VendorMe } from '../types/vendorMe'

// Vendor: own business and category, for the package form.
// 403 VENDOR_NOT_APPROVED when not approved; 403 without a code for other roles
export async function getVendorMe(signal?: AbortSignal) {
  const { data } = await api.get<VendorMe>('/vendor/me', { signal })
  return data
}

// Vendor: own packages

// Every status, private ones too; deleted ones are left out
export async function getOwnPackages(signal?: AbortSignal) {
  const { data } = await api.get<OwnPackage[]>('/vendor/packages', { signal })
  return data
}

// 201 with the new package, always a DRAFT. 400 PACKAGE_LIMIT_REACHED at the limit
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

// 400 PACKAGE_LOCKED when it has a confirmed booking
export async function deletePackage(id: number) {
  await api.delete(`/vendor/packages/${id}`)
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
