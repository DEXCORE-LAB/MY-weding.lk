import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  ApplicationDetail,
  ApplicationListParams,
  ApplicationSummary,
  RejectApplicationRequest,
  ReviewResult,
} from '../types/vendorApplication'

const BASE = '/admin/vendor-applications'

// Newest first
export async function getVendorApplications(
  { status, ...paging }: ApplicationListParams,
  signal?: AbortSignal,
) {
  const params = status === 'ALL' ? paging : { status, ...paging }
  const { data } = await api.get<PageResponse<ApplicationSummary>>(BASE, { params, signal })
  return data
}

export async function getVendorApplication(id: string, signal?: AbortSignal) {
  const { data } = await api.get<ApplicationDetail>(`${BASE}/${encodeURIComponent(id)}`, {
    signal,
  })
  return data
}

// Needs the Bearer token, so it can't be a plain link. 404 = no PDF
export async function getProofPdf(id: number) {
  const { data } = await api.get<Blob>(`${BASE}/${id}/proof`, {
    responseType: 'blob',
    headers: { Accept: 'application/pdf' },
  })
  // Always treat it as a PDF, so the bytes can never open as a page on our site
  return new Blob([data], { type: 'application/pdf' })
}

export async function approveVendorApplication(id: number) {
  const { data } = await api.post<ReviewResult>(`${BASE}/${id}/approve`)
  return data
}

export async function rejectVendorApplication(id: number, body: RejectApplicationRequest) {
  const { data } = await api.post<ReviewResult>(`${BASE}/${id}/reject`, body)
  return data
}
